import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

// Database connection config
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'u896451268_ProgrammersLab',
  password: process.env.DB_PASS || '@ProgrammersLab1',
  database: process.env.DB_NAME || 'u896451268_programmerslab',
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, company, phone, services, message } = body;

    // Validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    // Database insert
    const connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO contact (name, email, phone, subject, message, created_at) 
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        name,
        email,
        phone || '',
        `Services: ${services?.join(', ') || 'General'} ${company ? `| Company: ${company}` : ''}`,
        message
      ]
    );

    await connection.end();

    return NextResponse.json({ 
      success: true, 
      message: 'Message sent successfully!',
      id: result.insertId 
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
