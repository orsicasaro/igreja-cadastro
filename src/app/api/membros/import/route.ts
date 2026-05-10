import { NextResponse } from 'next/server';
import db, { initDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    await initDb();
    const { members } = await req.json();

    if (!members || !Array.isArray(members)) {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    }

    let importados = 0;
    let ignorados = 0;

    for (const m of members) {
      // Normaliza CPF para verificação
      const cpf = m.cpf || m.CPF;
      if (!cpf) {
        ignorados++;
        continue;
      }

      // Verifica se CPF já existe
      const existing = await db.query('SELECT id FROM members WHERE cpf = ?', [cpf]);
      if (existing && existing.length > 0) {
        ignorados++;
        continue;
      }

      // Gerar número sequencial para cada um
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
        m.nome || m.Nome || '',
        cpf,
        m.datanascimento || m.dataNascimento || m.Nascimento || '',
        m.datamembro || m.dataMembro || m['Membro Desde'] || '',
        m.cargo || m.Cargo || '',
        m.estadocivil || m.estadoCivil || m['Estado Civil'] || '',
        m.setor || m.Setor || '',
        m.whatsapp || m.WhatsApp || '',
        m.email || m.Email || '',
        m.fotobase64 || m.fotoBase64 || ''
      ]);

      importados++;
    }

    return NextResponse.json({ success: true, importados, ignorados });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao importar: ' + error.message }, { status: 500 });
  }
}
