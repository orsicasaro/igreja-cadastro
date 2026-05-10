'use client';

import { useEffect, useState } from 'react';
import styles from './page.module.css';
import * as XLSX from 'xlsx';
import Carteirinha from '@/components/Carteirinha';

export default function AdminPanel() {
  const [senha, setSenha] = useState('');
  const [auth, setAuth] = useState(false);
  const [membros, setMembros] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [membroSelecionado, setMembroSelecionado] = useState<any | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (senha === 'Tami1234') {
      setAuth(true);
      fetchMembros();
    } else {
      alert('Senha incorreta!');
    }
  };

  const fetchMembros = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/membros');
      const data = await res.json();
      setMembros(data);
    } catch (err) {
      console.error(err);
      alert('Erro ao buscar membros.');
    } finally {
      setLoading(false);
    }
  };

  const deleteMembro = async (id: number, nome: string) => {
    if (confirm(`Tem certeza que deseja apagar o registro de ${nome}? Essa ação não pode ser desfeita.`)) {
      try {
        const response = await fetch('/api/membros', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });
        if (response.ok) {
          fetchMembros();
        } else {
          alert('Erro ao apagar membro.');
        }
      } catch (err) {
        alert('Erro de conexão.');
      }
    }
  };

  const exportExcel = () => {
    const wsData = membros.map(m => ({
      'Número': m.numero,
      'Nome': m.nome,
      'CPF': m.cpf,
      'Nascimento': m.datanascimento || m.dataNascimento,
      'Membro Desde': m.datamembro || m.dataMembro,
      'Cargo': m.cargo,
      'Estado Civil': m.estadocivil || m.estadoCivil,
      'Setor': m.setor,
      'WhatsApp': m.whatsapp,
      'Email': m.email
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Membros");
    XLSX.writeFile(wb, "Membros_Igreja.xlsx");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const response = await fetch('/api/membros/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ members: data })
        });

        const result = await response.json();
        if (response.ok) {
          alert(`Importação concluída!\nImportados: ${result.importados}\nIgnorados (CPF repetido): ${result.ignorados}`);
          fetchMembros();
        } else {
          alert('Erro na importação: ' + result.error);
        }
      } catch (err) {
        console.error(err);
        alert('Erro ao processar arquivo Excel.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const exportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(membros);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "backup_membros.csv";
    link.click();
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(membros, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "backup_membros.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const printList = () => {
    window.print();
  };

  if (!auth) {
    return (
      <div className={styles.container}>
        <div className={styles.loginCard}>
          <h2>Acesso Restrito</h2>
          <form onSubmit={handleLogin}>
            <input 
              type="password" 
              className={styles.input} 
              placeholder="Digite a senha" 
              value={senha} 
              onChange={e => setSenha(e.target.value)} 
            />
            <button type="submit" className={styles.button}>Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Painel de Controle - Membros ({membros.length})</h2>
        <div className={styles.actions}>
          <button onClick={fetchMembros} className={styles.actionBtn}>Atualizar Lista</button>
          <label className={`${styles.actionBtn} ${styles.import}`}>
            Importar Excel
            <input type="file" accept=".xlsx, .xls" onChange={handleImport} style={{ display: 'none' }} />
          </label>
          <button onClick={exportExcel} className={`${styles.actionBtn} ${styles.excel}`}>Exportar Excel</button>
          <button onClick={exportCSV} className={`${styles.actionBtn} ${styles.csv}`}>Backup CSV</button>
          <button onClick={exportJSON} className={`${styles.actionBtn} ${styles.json}`}>Backup JSON</button>
          <button onClick={printList} className={`${styles.actionBtn} ${styles.pdf}`}>Imprimir Lista (PDF)</button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Matrícula</th>
              <th>Nome</th>
              <th>CPF</th>
              <th>Cargo</th>
              <th>Telefone</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{textAlign:'center'}}>Carregando...</td></tr>
            ) : membros.map(m => (
              <tr key={m.id}>
                <td>{m.numero}</td>
                <td>{m.nome}</td>
                <td>{m.cpf}</td>
                <td>{m.cargo}</td>
                <td>{m.whatsapp}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => setMembroSelecionado(m)} 
                      className={styles.carteirinhaBtn}
                    >
                      Gerar Carteirinha
                    </button>
                    <button 
                      onClick={() => deleteMembro(m.id, m.nome)} 
                      className={styles.deleteBtn}
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {membroSelecionado && (
        <div className={styles.carteirinhaModal}>
          <div className={styles.modalContent}>
            <button className={styles.closeModal} onClick={() => setMembroSelecionado(null)}>Fechar</button>
            <button className={styles.printBtn} onClick={() => window.print()}>Imprimir Carteirinha</button>
            <div style={{ clear: 'both', display: 'flex', justifyContent: 'center' }}>
              <Carteirinha member={membroSelecionado} />
            </div>
          </div>
        </div>
      )}

      {/* Esconde tudo exceto a carteirinha ao imprimir */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .carteirinhaModal, .carteirinhaModal * { visibility: visible; }
          .carteirinhaModal { position: absolute; left: 0; top: 0; background: transparent; padding: 0; }
          .modalContent { background: transparent; box-shadow: none; max-width: none; }
          .closeModal, .printBtn { display: none !important; }
        }
      `}} />
    </div>
  );
}
