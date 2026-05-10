import React from 'react';
import styles from './Carteirinha.module.css';

interface Member {
  numero: string;
  nome: string;
  cpf: string;
  dataNascimento?: string;
  datanascimento?: string;
  dataMembro?: string;
  datamembro?: string;
  cargo: string;
  estadoCivil?: string;
  estadocivil?: string;
  setor: string;
  fotoBase64?: string;
  fotobase64?: string;
}

export default function Carteirinha({ member }: { member: Member }) {
  // Converte YYYY-MM-DD para DD/MM/YYYY
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateString;
  };

  // Converte YYYY-MM-DD para MMM/YY (ex: fev/22)
  const formatMesAno = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00');
    const mes = date.toLocaleString('pt-BR', { month: 'short' }).replace('.', '');
    const ano = date.getFullYear().toString().substring(2);
    return `${mes}/${ano}`;
  };

  // Cálculo da validade: 24 meses a partir de hoje
  const getValidade = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 24);
    return date.toLocaleDateString('pt-BR');
  };
  const validade = getValidade();

  return (
    <div className={styles.carteiraWrapper} id="printArea">
      
      {/* FRENTE */}
      <div className={`${styles.carteira} ${styles.frente}`}>
        <div className={styles.frenteTop}>
          <div className={styles.logoContainer}>
            {/* Logo da Igreja - como o usuário anexou fotos e não uma URL, usaremos um placeholder estético ou você pode trocar pelo arquivo real em public/logo.png */}
            <img src="/logo.png" alt="Logo" className={styles.logoFrente} onError={(e) => {
              // Fallback se não tiver logo.png na pasta public
              e.currentTarget.src = 'https://via.placeholder.com/150x150.png?text=LOGO';
            }} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.churchName}>IGREJA EVANGÉLICA ASSEMBLEIA DE<br/>DEUS MINISTÉRIO SEMENTES DA FÉ</h1>
            <p className={styles.churchDetails}>
              Av. Manoel Isidoro Martins, 1025 - Jardim Bela Vista - Guarulhos - SP<br/>
              CEP: 07132-230 - CNPJ: 09.233.879/0001-96
            </p>
          </div>
        </div>
        
        <div className={styles.frenteBottom}>
          <div className={styles.photoContainer}>
            <img src={member.fotobase64 || member.fotoBase64 || 'https://via.placeholder.com/150x200.png?text=FOTO'} alt="Foto do Membro" className={styles.photo} />
            <span className={styles.validadeLabel}>VALIDADE</span>
            <span className={styles.validadeBox}>{validade}</span>
          </div>
          <div className={styles.fieldsContainer}>
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>NOME</span>
              <div className={styles.fieldValue}>{member.nome}</div>
            </div>
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>CPF</span>
              <div className={styles.fieldValue}>{member.cpf}</div>
            </div>
            <div className={styles.fieldGroupRow}>
              <div style={{ flex: 1 }}>
                <span className={styles.fieldLabel}>NASCIMENTO</span>
                <div className={styles.fieldValue}>{formatDate(member.datanascimento || member.dataNascimento || '')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VERSO */}
      <div className={`${styles.carteira} ${styles.verso}`}>
        <img src="/logo.png" alt="Marca d'água" className={styles.watermark} onError={(e) => {
           e.currentTarget.src = 'https://via.placeholder.com/150x150.png?text=LOGO';
        }} />
        <div className={styles.versoContent}>
          
          <div className={styles.versoRow}>
            <div className={styles.versoField}>
              <div className={styles.versoLabel}>ESTADO CIVIL</div>
              <div className={styles.versoValue}>{member.estadocivil || member.estadoCivil}</div>
            </div>
            <div className={styles.versoField}>
              <div className={styles.versoLabel}>FUNÇÃO</div>
              <div className={styles.versoValue}>{member.cargo}</div>
            </div>
          </div>

          <div className={styles.versoRow}>
            <div className={styles.versoField}>
              <div className={styles.versoLabel}>MEMBRO DESDE</div>
              <div className={styles.versoValue}>{formatMesAno(member.datamembro || member.dataMembro || '')}</div>
            </div>
            <div className={styles.versoField}>
              <div className={styles.versoLabel}>SETOR</div>
              <div className={styles.versoValue}>{member.setor}</div>
            </div>
          </div>

          <div className={styles.leiText}>
            <div className={styles.leiTitle}>LEI Nº 9.982, DE 14 DE JULHO DE 2000.</div>
            <div className={styles.leiDesc}>
              Dispõe sobre a prestação de assistência religiosa nas entidades hospitalares
              públicas e privadas, bem como nos estabelecimentos prisionais civis e militares.
            </div>
          </div>

          <div className={styles.signatureArea}>
            <div className={styles.signatureLine}>
              {/* Espaço para imagem da assinatura, se houver */}
            </div>
            <div className={styles.signatureTitle}>ASSINATURA DO PASTOR</div>
            <div className={styles.signatureName}>Pastor Lucas Gomes de Souza</div>
          </div>

        </div>
      </div>

    </div>
  );
}
