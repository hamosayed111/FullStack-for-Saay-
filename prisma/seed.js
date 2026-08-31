import 'dotenv/config'
import { prisma } from '../src/config/db.js'

async function main() {
  console.log('Clearing existing desks and services...')
  await prisma.booking.deleteMany()
  await prisma.desk.deleteMany()
  await prisma.service.deleteMany()

  const servicesData = [
    {
      name: "Shared Space",
      price: 25,
      pricingPackages: { "3": 55, "6": 100, "8": 150 },
      desksCount: 20
    },
    {
      name: "Silent Room",
      price: 25,
      pricingPackages: { "3": 55, "6": 100, "8": 150 },
      desksCount: 10
    },
    {
      name: "Girl's Room / Shared Space",
      price: 25,
      pricingPackages: { "3": 55, "6": 100, "8": 150 },
      desksCount: 8
    },
    {
      name: "Meeting Room (Up to 8)",
      price: 120,
      pricingPackages: { "3": 300 },
      desksCount: 1
    },
    {
      name: "Meeting Room (Up to 15)",
      price: 150,
      pricingPackages: { "3": 400 },
      desksCount: 1
    }
  ]

  console.log('Seeding services and desks...')

  for (const s of servicesData) {
    const service = await prisma.service.create({
      data: {
        name: s.name,
        price: s.price,
        pricingPackages: s.pricingPackages
      }
    })

    const desks = []
    for (let i = 1; i <= s.desksCount; i++) {
      desks.push({
        deskNumber: i,
        serviceId: service.id
      })
    }

    await prisma.desk.createMany({
      data: desks
    })

    console.log(`Created service '${s.name}' with ${s.desksCount} desk(s).`)
  }

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
