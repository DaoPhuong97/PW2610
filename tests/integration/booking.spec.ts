import { test, expect } from '@playwright/test';
import { z } from 'zod';
test('verify get all bookings', async ({ request }) => {

    const schema = z.array(z.object({
        bookingid: z.number()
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

    test('update a booking', async ({ request }) => {
        const getTokenResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
            data: {
                username: 'admin',
                password: 'password123'
            },
            headers: {
                'Content-Type': 'application/json',
            }
        });
        expect(getTokenResponse.ok()).toBeTruthy();
        expect(getTokenResponse.status()).toBe(200);
        const tokenResponseBody = await getTokenResponse.json();
        const { token } = tokenResponseBody; // json destructing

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
        const response = await request.put('https://restful-booker.herokuapp.com/booking/1', {
            data: BookingPayload,
            headers: {
                'Content-Type': 'application/json',
                'Cookie': `token=${token}`
            }
        });
        expect(response.ok()).toBeTruthy();
        expect(response.status()).toBe(200);
        const responseBody = await response.json();
        expect(responseBody).toMatchObject(BookingPayload);
    })
test('delete a booking', async ({request}) => {
    const getTokenResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            username: 'admin',
            password: 'password123'
        },
        headers: {
            'Content-Type': 'application/json',
        }
    });
    expect(getTokenResponse.ok()).toBeTruthy();
    expect(getTokenResponse.status()).toBe(200);
    const tokenResponseBody = await getTokenResponse.json();
    const {token}   = tokenResponseBody; // json destructing

    const response = await request.delete('https://restful-booker.herokuapp.com/booking/ababa', {
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `token=${token}`
        }
    });
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(201);
})
