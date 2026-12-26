import { PrismaClient } from "@prisma/client"
import pg from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const { Pool } = pg

console.log("DATABASE_URL in db.js:", process.env.DATABASE_URL)

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

const adapter = new PrismaPg(pool)

// if we are in the development environment, we want to log all queries, info, warnings and errors. In production, we only want to log errors.
const prisma = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "info", "warn", "error"] : ["error"],
})

// connecting and disconnecting the DB by Prisma

const connectDB = async () => {
    try {
        await prisma.$connect()
        console.log("Database connected successfully")
    } catch (error) {
        console.error("Database connection failed:", error.message)
        process.exit(1) // this will terminate the process if the database connection fails
    }
}




const disconnectDB = async () => {
    
        await prisma.$disconnect()
        console.log("Database disconnected successfully")
    
}


export { prisma, connectDB, disconnectDB }