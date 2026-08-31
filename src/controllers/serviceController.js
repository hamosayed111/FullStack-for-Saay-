import { prisma } from '../config/db.js'

const getServices = async (req, res) => {
    try {
        const services = await prisma.service.findMany({
            include: {
                _count: {
                    select: { desks: true }
                }
            }
        })
        
        // Map Prisma services to the dynamic format expected by the frontend
        const dynamicServices = services.map(s => {
            const pricing = s.pricingPackages || {};
            return {
                id: s.id,
                name: s.name,
                hourlyRate: s.price,
                sheetCapacity: s._count.desks,
                rate3h: pricing["3"] || 0,
                rate6h: pricing["6"] || 0,
                fullDayRate: pricing["8"] || 0
            }
        })
        
        return res.status(200).json(dynamicServices)
    } catch (error) {
        console.error("Error fetching services:", error);
        return res.status(500).json({ message: 'Internal server error' })
    }
}

export default { getServices }
