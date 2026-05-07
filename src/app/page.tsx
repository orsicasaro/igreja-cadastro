'use client';

import { useState } from 'react';
import styles from './page.module.css';

export default function Formulario() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    dataNascimento: '',
    dataMembro: '',
    cargo: '',
    estadoCivil: '',
    setor: '',
    whatsapp: '',
    email: '',
    fotoBase64: ''
  });
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatWhatsApp = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === 'cpf') {
      newValue = formatCPF(value);
    } else if (name === 'whatsapp') {
      newValue = formatWhatsApp(value);
    } else if (name === 'email') {
      newValue = value.toLowerCase();
    } else if (name === 'cargo' || name === 'estadoCivil') {
      // Deixa o valor exato selecionado no select sem mexer, para não quebrar a UI
      // Como os options já estão em Maiúsculas no HTML, vai salvar correto.
      newValue = value;
    } else {
      newValue = value.toUpperCase();
    }

    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, fotoBase64: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/membros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSucesso(true);
      } else {
        const error = await response.json();
        alert('Erro ao enviar: ' + error.error);
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao enviar o formulário.');
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <main className={styles.container}>
        <div className={styles.formCard}>
          <div className={styles.successMessage}>
            <span className={styles.successIcon}>✨</span>
            <h2>Cadastro Realizado!</h2>
            <p>Os seus dados foram enviados com sucesso para a secretaria da Sementes da Fé.</p>
            <button className={styles.newCadastroBtn} onClick={() => {
              setSucesso(false);
              setFormData({nome: '', cpf: '', dataNascimento: '', dataMembro: '', cargo: '', estadoCivil: '', setor: '', whatsapp: '', email: '', fotoBase64: ''});
            }}>
              Fazer novo cadastro
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <div className={styles.formCard}>
        
        <div className={styles.header}>
          <img src="/logo.png" alt="Logo Sementes da Fé" className={styles.logo} />
          <h1 className={styles.title}>Assembleia de Deus</h1>
          <h2 className={styles.subtitle}>Ministério Sementes da Fé</h2>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Nome Completo</label>
            <input required type="text" name="nome" value={formData.nome} onChange={handleChange} className={styles.input} placeholder="NOME COMPLETO" />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>CPF</label>
            <input required type="text" name="cpf" value={formData.cpf} onChange={handleChange} className={styles.input} placeholder="000.000.000-00" />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Data de Nascimento</label>
            <input required type="date" name="dataNascimento" value={formData.dataNascimento} onChange={handleChange} className={styles.input} />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Data de Membro</label>
            <input required type="date" name="dataMembro" value={formData.dataMembro} onChange={handleChange} className={styles.input} />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Cargo Eclesiástico</label>
            <select required name="cargo" value={formData.cargo} onChange={handleChange} className={styles.input}>
              <option value="">SELECIONE...</option>
              <option value="MEMBRO">MEMBRO</option>
              <option value="CONGREGADO">CONGREGADO</option>
              <option value="AUXILIAR">AUXILIAR</option>
              <option value="DIÁCONO">DIÁCONO</option>
              <option value="DIACONISA">DIACONISA</option>
              <option value="PRESBÍTERO">PRESBÍTERO</option>
              <option value="EVANGELISTA">EVANGELISTA</option>
              <option value="MISSIONÁRIO(A)">MISSIONÁRIO(A)</option>
              <option value="PASTOR">PASTOR</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Estado Civil</label>
            <select required name="estadoCivil" value={formData.estadoCivil} onChange={handleChange} className={styles.input}>
              <option value="">SELECIONE...</option>
              <option value="SOLTEIRO(A)">SOLTEIRO(A)</option>
              <option value="CASADO(A)">CASADO(A)</option>
              <option value="DIVORCIADO(A)">DIVORCIADO(A)</option>
              <option value="VIÚVO(A)">VIÚVO(A)</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Setor / Congregação</label>
            <input required type="text" name="setor" value={formData.setor} onChange={handleChange} className={styles.input} placeholder="EX: SEDE" />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>WhatsApp</label>
            <input required type="text" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className={styles.input} placeholder="(00) 00000-0000" />
          </div>

          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>E-mail</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} className={styles.input} placeholder="email@exemplo.com" />
          </div>

          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Foto 3x4 (Rosto Visível)</label>
            <div className={styles.fileContainer}>
              <input required type="file" accept="image/*" onChange={handleFileChange} className={styles.fileInput} />
              {formData.fotoBase64 && (
                <img src={formData.fotoBase64} alt="Preview" className={styles.previewImage} />
              )}
            </div>
          </div>

          <div className={styles.fullWidth}>
            <button type="submit" disabled={loading} className={styles.button}>
              {loading ? 'Processando envio...' : 'Finalizar e Enviar Cadastro'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
