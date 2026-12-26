export const validateRequest = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body) // CHECKING IF THE INPUT MATCHES THE SCHEMA WE CREATED.
        if (!result.success) {
            // Defensively extract errors in case the Zod structure differs
            const issues = result.error.issues || result.error.errors || [];
            const errors = issues.length > 0 
                ? issues.map((err) => err.message)
                : [result.error.message || "Invalid request data"];
            
            return res.status(400).json({ 
                success: false, 
                message: errors.join(", "),
                errors 
            })
        }
        next()

        
    }
}