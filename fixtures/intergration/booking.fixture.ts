import { test as base } from "@playwright/test";

type BookingFixtures = {
  bookingId: number;
  authToken: string;
};

export const test = base.extend<BookingFixtures>({
  bookingId: async ({ request }, use) => {
    const allBookingsResponse = await request.get(
      "https://restful-booker.herokuapp.com/booking",
    );
    const allBookingsResponseBody = await allBookingsResponse.json();
    const randomBookingId =
      allBookingsResponseBody[
        Math.floor(Math.random() * allBookingsResponseBody.length)
      ].bookingid;
    use(randomBookingId);
  },
  authToken: async ({ request }, use) => {
    const getTokenResponse = await request.post(
      "https://restful-booker.herokuapp.com/auth",
      {
        data: {
          username: "admin",
          password: "password123",
        },
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    const tokenResponseBody = await getTokenResponse.json();
    const { token } = tokenResponseBody; // json destructing
    use(token);
  },
});

export { expect } from "@playwright/test";
