import { NextResponse } from 'next/server';
import db, { initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await initDb();
    const rows = await db.query('SELECT * FROM members ORDER BY createdat DESC');
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao buscar membros: ' + error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await initDb();
    const data = await req.json();

    // Verifica se CPF já existe
    const existing = await db.query('SELECT id FROM members WHERE cpf = ?', [data.cpf]);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: 'CPF já cadastrado.' }, { status: 400 });
    }

    // Gerar número sequencial
    const last = await db.query("SELECT numero FROM members WHERE numero LIKE '2026%' ORDER BY numero DESC LIMIT 1");
    let proximoNumero = '2026000001';
    if (last && last.length > 0 && (last[0] as any).numero) {
      const lastNum = parseInt((last[0] as any).numero, 10);
      proximoNumero = (lastNum + 1).toString();
    }

    await db.query(`
      INSERT INTO members (numero, nome, cpf, datanascimento, datamembro, cargo, estadocivil, setor, whatsapp, email, fotobase64)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      proximoNumero,
      data.nome,
      data.cpf,
      data.dataNascimento,
      data.dataMembro,
      data.cargo,
      data.estadoCivil,
      data.setor,
      data.whatsapp,
      data.email,
      data.fotoBase64
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao cadastrar: ' + error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await initDb();
    const { id } = await req.json();
    await db.query('DELETE FROM members WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao deletar: ' + error.message }, { status: 500 });
  }
}
