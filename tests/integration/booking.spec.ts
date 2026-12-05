import { test, expect } from '../../fixtures/intergration/booking.fixture';
import { z } from 'zod';

test('verify get all bookings', async ({ request }) => {

    const schema = z.array(z.object({
        bookingid: z.number(),
    }));

    await request.get('https://restful-booker.herokuapp.com/booking')
        .then(async (response) => {
            expect(response.ok()).toBeTruthy();
            expect(response.status()).toBe(200);
            const responseBody = await response.json();
            const parsedData = schema.safeParse(responseBody);
            expect(parsedData.success).toBeTruthy();
        })

})

test('verify get booking by id', async ({ request, bookingId }) => {

    const BookingSchema = z.object({
        firstname: z.string(),
        lastname: z.string(),
        totalprice: z.number(),
        depositpaid: z.boolean(),
        bookingdates: z.object({
            checkin: z.string(),
            checkout: z.string(),
        }),
        additionalneeds: z.string().optional(),
    });
    const response = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    const responseBody = await response.json();

    const parsedData = BookingSchema.safeParse(responseBody);
    expect(parsedData.success).toBeTruthy();
})

test('create a new booking', async ({ request }) => {
    const BookingPayload = {
        firstname: 'Ha',
        lastname: 'Do',
        totalprice: 150,
        depositpaid: true,
        bookingdates: {
            checkin: '2027-01-13',
            checkout: '2027-01-10'
        },
        additionalneeds: 'Breakfast'
    }
    const response = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: BookingPayload,
        headers: {
            'Content-Type': 'application/json',
        }
    });
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('bookingid');
    expect(responseBody).toHaveProperty('booking');
    expect(responseBody.booking).toMatchObject(BookingPayload);
})

test('update a booking', async ({ request, authToken, bookingId }) => {


    const BookingPayload = {
        firstname: 'Ha',
        lastname: 'Do',
        totalprice: 150,
        depositpaid: true,
        bookingdates: {
            checkin: '2027-01-13',
            checkout: '2027-01-10'
        },
        additionalneeds: 'Breakfast'
    }
    const response = await request.put(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        data: BookingPayload,
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `token=${authToken}`
        }
    });
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    expect(responseBody).toMatchObject(BookingPayload);
})

test('delete a booking', async ({ request, authToken, bookingId }) => {

    const response = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `token=${authToken}`
        }
    });
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(201);
})
