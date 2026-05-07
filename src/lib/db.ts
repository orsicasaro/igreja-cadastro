import { createPool } from '@vercel/postgres';
import path from 'path';

// Detecta se estamos na Vercel ou em produção com Postgres
const isVercel = process.env.VERCEL === '1' || !!process.env.POSTGRES_URL;

// Interface unificada para que o resto do sistema não precise saber qual banco está usando
export const db = {
  async query(text: string, params: any[] = []) {
    if (isVercel) {
      // MODO NUVEM (Vercel Postgres / Neon)
      const pool = createPool();
      // Converte a sintaxe ? do SQLite para $1, $2 do Postgres
      let index = 0;
      const pgText = text.replace(/\?/g, () => `$${++index}`);
      const result = await pool.query(pgText, params);
      return result.rows;
    } else {
      // MODO LOCAL (SQLite)
      // Usamos require dinâmico para não quebrar o build da Vercel que não tem o driver nativo do SQLite
      const Database = require('better-sqlite3');
      const dbPath = path.join(process.cwd(), 'igreja.db');
      const sqlite = new Database(dbPath);
      
      const stmt = sqlite.prepare(text);
      if (text.trim().toUpperCase().startsWith('SELECT')) {
        return stmt.all(...params);
      } else {
        const result = stmt.run(...params);
        return [result];
      }
    }
  }
};

// Inicialização automática das tabelas (Funciona nos dois bancos)
export const initDb = async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS members (
        id ${isVercel ? 'SERIAL' : 'INTEGER'} PRIMARY KEY ${isVercel ? '' : 'AUTOINCREMENT'},
        numero TEXT UNIQUE,
        nome TEXT,
        cpf TEXT UNIQUE,
        dataNascimento TEXT,
        dataMembro TEXT,
        cargo TEXT,
        estadoCivil TEXT,
        setor TEXT,
        whatsapp TEXT,
        email TEXT,
        fotoBase64 TEXT,
        createdAt ${isVercel ? 'TIMESTAMP' : 'DATETIME'} DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await db.query(createTableQuery);
  } catch (e) {
    console.log("DB Init status:", e);
  }
};

// Tenta inicializar ao carregar o módulo
if (typeof window === 'undefined') {
  initDb();
}

export default db;
