
import pino from 'pino'

const isDev = process.env.NODE_ENV === 'development'

const config = {
    level: isDev ? 'debug' : 'info',
    transport: isDev
        ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                ignore: 'pid,hostname',
                translateTime: 'SYS:standard',
            },
        }
        : undefined,
    base: undefined, // Don't log pid and hostname
    timestamp: pino.stdTimeFunctions.isoTime,
}

export const logger = pino(config)

export interface LogContext {
    userId?: string
    action?: string
    resourceType?: string
    resourceId?: string
    [key: string]: any
}

export const logInfo = (message: string, context?: LogContext) => {
    logger.info(context || {}, message)
}

export const logError = (message: string, error?: any, context?: LogContext) => {
    // Pino handles Error objects well if passed as 'err'
    // For plain objects that might have non-enumerable props (rare for Supabase but possible), 
    // we ensure they are spread or passed clearly.
    const err = error instanceof Error ? error : { ...error };

    logger.error({ ...context, err }, message)
}

export const logWarn = (message: string, context?: LogContext) => {
    logger.warn(context || {}, message)
}

export const logDebug = (message: string, context?: LogContext) => {
    logger.debug(context || {}, message)
}
