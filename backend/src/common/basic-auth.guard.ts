import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class BasicAuthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const res = ctx.switchToHttp().getResponse();
    const auth = req.headers['authorization'] || '';
    const user = process.env.ADMIN_USER || '';
    const pass = process.env.ADMIN_PASS || '';

    if (!auth.startsWith('Basic ')) {
      res.setHeader('WWW-Authenticate', 'Basic realm="Admin"');
      throw new UnauthorizedException();
    }
    const [u, p] = Buffer.from(auth.slice(6), 'base64').toString().split(':');
    const ok = u === user && p === pass;
    if (!ok) {
      res.setHeader('WWW-Authenticate', 'Basic realm="Admin"');
      throw new UnauthorizedException();
    }
    (req as any).user = { username: u };
    return true;
  }
}
