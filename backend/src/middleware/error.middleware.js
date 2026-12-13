import { ZodError } from 'zod';

export function errorHandler(err, req, res, next) {
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            })),
        });
    }

    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON payload',
        });
    }

    if (err?.code === '23505') {
        return res.status(409).json({
            success: false,
            message: 'Resource already exists',
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
}
