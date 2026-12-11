import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'u896451268_ProgrammersLab',
  password: process.env.DB_PASS || '@ProgrammersLab1',
  database: process.env.DB_NAME || 'u896451268_programmerslab',
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, role, portfolio, coverNote } = body;

    // Validation
    if (!name || !email || !role) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and role are required.' },
        { status: 400 }
      );
    }

    // Database insert
    const connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO job_applications 
       (full_name, email, phone, position, portfolio_url, cover_letter, status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, 'new', NOW())`,
      [
        name,
        email,
        email, // Using email as phone temporarily
        role,
        portfolio || '',
        coverNote || ''
      ]
    );

    await connection.end();

    return NextResponse.json({ 
      success: true, 
      message: 'Application submitted successfully!',
      id: result.insertId 
    });

  } catch (error) {
    console.error('Career application error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
