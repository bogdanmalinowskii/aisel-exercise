import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common'
import { Observable, throwError } from 'rxjs'
import { catchError, switchMap } from 'rxjs/operators'
import { of } from 'rxjs'

@Injectable()
export class LatencyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LatencyInterceptor.name)
  private readonly failRate = Number(process.env.SIMULATED_FAIL_RATE ?? 0.04)

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const delay = 200 + Math.random() * 600

    return of(null).pipe(
      switchMap(() => new Promise((resolve) => setTimeout(resolve, delay))),
      switchMap(() => {
        if (Math.random() < this.failRate) {
          this.logger.warn('Simulated transient failure')
          return throwError(
            () =>
              new ServiceUnavailableException(
                'Network error: request failed',
              ),
          )
        }
        return next.handle()
      }),
      catchError((err) => throwError(() => err)),
    )
  }
}
