import React, { createContext, useContext, useState, ReactNode } from "react";

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
};

export type Service = {
  id: string;
  name: string;
  price: number;
};

export type BarItem = {
  id: string;
  name: string;
  price: number;
};

export type BarOrder = {
  id: string;
  itemId: string;
  quantity: number;
  price: number;
};

export type Booking = {
  id: string;
  customerId: string;
  startTime: string;
  endTime: string;
  serviceId: string;
  barOrders: BarOrder[];
};

export type PaymentStatus = "Pending" | "Paid" | "Cancelled";

export type Payment = {
  id: string;
  bookingId: string;
  status: PaymentStatus;
  bookingPrice: number;
  barOrderPrice: number;
  totalPrice: number;
  transactionId?: string;
  timestamp: string;
  processedBy: string;
};

type CrmContextType = {
  customers: Customer[];
  services: Service[];
  barItems: BarItem[];
  bookings: Booking[];
  payments: Payment[];
  addCustomer: (customer: Omit<Customer, "id">) => void;
  createBooking: (booking: Omit<Booking, "id" | "barOrders">) => void;
  addBarItemToBooking: (bookingId: string, itemId: string, quantity: number) => void;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus) => void;
};

const CrmContext = createContext<CrmContextType | undefined>(undefined);

export function CrmProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([
    { id: "c1", name: "John Doe", phone: "1234567890", email: "john@example.com" },
  ]);
  const [services] = useState<Service[]>([
    { id: "s1", name: "Hot Desk", price: 20 },
    { id: "s2", name: "Meeting Room", price: 50 },
  ]);
  const [barItems] = useState<BarItem[]>([
    { id: "b1", name: "Coffee", price: 3 },
    { id: "b2", name: "Sandwich", price: 7 },
  ]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  const addCustomer = (customer: Omit<Customer, "id">) => {
    setCustomers((prev) => [...prev, { ...customer, id: `c${Date.now()}` }]);
  };

  const createBooking = (bookingData: Omit<Booking, "id" | "barOrders">) => {
    const newBooking: Booking = {
      ...bookingData,
      id: `bk${Date.now()}`,
      barOrders: [],
    };
    setBookings((prev) => [...prev, newBooking]);

    const service = services.find((s) => s.id === bookingData.serviceId);
    const bookingPrice = service ? service.price : 0;

    const newPayment: Payment = {
      id: `pay${Date.now()}`,
      bookingId: newBooking.id,
      status: "Pending",
      bookingPrice: bookingPrice,
      barOrderPrice: 0,
      totalPrice: bookingPrice,
      timestamp: new Date().toISOString(),
      processedBy: "Admin User", 
    };
    setPayments((prev) => [...prev, newPayment]);
  };

  const addBarItemToBooking = (bookingId: string, itemId: string, quantity: number) => {
    const item = barItems.find((b) => b.id === itemId);
    if (!item) return;

    const orderPrice = item.price * quantity;
    const newOrder: BarOrder = {
      id: `ord${Date.now()}`,
      itemId,
      quantity,
      price: orderPrice,
    };

    setBookings((prev) =>
      prev.map((bk) =>
        bk.id === bookingId ? { ...bk, barOrders: [...bk.barOrders, newOrder] } : bk
      )
    );

    setPayments((prev) =>
      prev.map((pay) => {
        if (pay.bookingId === bookingId) {
          const newBarOrderPrice = pay.barOrderPrice + orderPrice;
          return {
            ...pay,
            barOrderPrice: newBarOrderPrice,
            totalPrice: pay.bookingPrice + newBarOrderPrice,
          };
        }
        return pay;
      })
    );
  };

  const updatePaymentStatus = (paymentId: string, status: PaymentStatus) => {
    setPayments((prev) =>
      prev.map((pay) => {
        if (pay.id === paymentId) {
          const updatedPay = { ...pay, status };
          if (status === "Paid" && !updatedPay.transactionId) {
            updatedPay.transactionId = `txn${Date.now()}`;
          }
          return updatedPay;
        }
        return pay;
      })
    );
  };

  return (
    <CrmContext.Provider
      value={{
        customers,
        services,
        barItems,
        bookings,
        payments,
        addCustomer,
        createBooking,
        addBarItemToBooking,
        updatePaymentStatus,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
}

export function useCrm() {
  const context = useContext(CrmContext);
  if (context === undefined) {
    throw new Error("useCrm must be used within a CrmProvider");
  }
  return context;
}
