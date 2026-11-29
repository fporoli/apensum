import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { callerUserId, isOrgMember } from './access';
import { issueSession } from './auth.controller';
import { clientIp } from './client-ip';
import { DbService } from './db.service';
import { DemoPoolService } from './demo-pool.service';
import { demoPeopleOf } from './demo-switch';
import { Public, type AuthenticatedRequest } from './jwt.guard';
import { HourlyLimiter } from './password-reset';

/** New demo companies per address and hour; tries of a name per address and hour (4000 names: no guessing). */
const STARTS_PER_IP = 10;
const RESUMES_PER_IP = 10;

/**
 * The demo instance's companies (docs/dev/DEMO_DATA.md "Demo companies", `DEMO_POOL`): "Demo starten" hands the visitor a
 * company of their own and signs them in as Ueli (its user); "Demo fortsetzen" finds it again by its name (BlueBird9);
 * the user menu's switcher lists the people of the visitor's company. Each sign-in is an ordinary session of that
 * company's account; nothing reaches another company. Off (`demo-off`) where the instance has no pool.
 */
@Controller()
export class DemoController {
  private readonly startsPerIp = new HourlyLimiter(STARTS_PER_IP);
  private readonly resumesPerIp = new HourlyLimiter(RESUMES_PER_IP);

  constructor(private readonly db: DbService, private readonly pool: DemoPoolService) {}

  /** Whether the instance hands out demo companies (the start page asks). */
  @Public()
  @Get('demo/status')
  status() {
    return { ok: true, enabled: this.pool.enabled() };
  }

  @Public()
  @Post('demo/start')
  async start(@Req() req: { headers?: Record<string, string | string[] | undefined>; socket?: { remoteAddress?: string } }) {
    const db = this.db.getDb();
    if (!db || !this.pool.enabled()) return { ok: false, error: 'demo-off' };
    if (!this.startsPerIp.allow(clientIp(req), Date.now())) return { ok: false, error: 'too-many-attempts' }; // real time: rate limits
    const company = await this.pool.claim();
    if (!company) return { ok: false, error: 'demo-full' };
    return this.signIn(company);
  }

  @Public()
  @Post('demo/resume')
  async resume(@Body() body: { name?: unknown }, @Req() req: { headers?: Record<string, string | string[] | undefined>; socket?: { remoteAddress?: string } }) {
    const db = this.db.getDb();
    if (!db || !this.pool.enabled()) return { ok: false, error: 'demo-off' };
    if (!this.resumesPerIp.allow(clientIp(req), Date.now())) return { ok: false, error: 'too-many-attempts' }; // real time: rate limits
    const company = await this.pool.find(body?.name);
    if (!company) return { ok: false, error: 'demo-unknown' };
    return this.signIn(company);
  }

  /** The people of the caller's demo company to switch to (with their demo password), for a member of it. */
  @Get('organizations/:orgId/demo-people')
  async people(@Param('orgId') orgId: string, @Req() req: AuthenticatedRequest) {
    const db = this.db.getDb();
    if (!db || !this.pool.enabled()) return { ok: true, people: [] };
    const userId = req.user ? await callerUserId(db, req.user) : null;
    if (!userId || !(await isOrgMember(db, orgId, userId))) return { ok: true, people: [] };
    const [demo] = (await db.execute(sql`SELECT name FROM demo_companies WHERE organization_id = ${orgId}::uuid AND status = 'claimed'`)).rows as { name: string }[];
    if (!demo) return { ok: true, people: [] };
    await this.pool.touch(orgId);
    return { ok: true, name: demo.name, people: await demoPeopleOf(db, orgId) };
  }

  private async signIn(company: { name: string; organizationId: string; email: string }) {
    const db = this.db.getDb()!;
    const [user] = (await db.execute(sql`SELECT id, email, display_name FROM users WHERE email = ${company.email} AND status = 'active'`)).rows as { id: string; email: string; display_name: string }[];
    if (!user) return { ok: false, error: 'demo-unknown' };
    return { ok: true, demoName: company.name, ...(await issueSession(db, user)) };
  }
}
