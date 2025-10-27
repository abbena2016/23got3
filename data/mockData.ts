
import type { Ben, Cat, Eng, Lot, LotPiece, Op, Ods, Pai, Piece, Por, Prog, Rub, Rubr, Rubrique, Scat, Sprog } from '../types';

export const beneficiaries: Ben[] = [
  { ID_BEN: 1, BEN: 'عبد الجبار المقاول', ADRESSE: 'غليزان', N_COMPTE: '11111111111111111111', BANQUE: 'البنك الفلاحي الجزائري غليزان', RC: '07058999999', CODEF: '445646546545456' },
  { ID_BEN: 2, BEN: 'رابح ماجر عبد الجبار', ADRESSE: 'غغغغغغ', N_COMPTE: '55555555555555555555', BANQUE: 'البنك التنمية المحلية غليزان', RC: '55456456456', CODEF: '545644564564' }
];

export const categories: Cat[] = [
  { ID_CAT: 1, C_CAT: '31000', INT_CAT: 'تثبيتات عينية' },
  { ID_CAT: 2, C_CAT: '32000', INT_CAT: 'تثبيتات معنوية' },
  { ID_CAT: 3, C_CAT: '33000', INT_CAT: 'تخصيصات الإستثمار للمؤسسات العمومية ذات الطابع الإداري و المؤسسات العمومية المماثلة الأخرى' }
];

export const engagements: Eng[] = [
  { ID_ENG: 1, ID_OP: 1, N_ENG: '01', ANNEE: '2024', NAT_ENG: 'تغطية مالية', PIECE: 'مقرر التغطية المالية رقم: 04 في: 05 / 03 / 2024', OB_ENG: 'مقرر التغطية المالية رقم: 04 في: 05 / 03 / 2024', M_ENG: 0.0, AE_ENG: 450000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 450000000.0, SOLDE_REL: 450000000.0, DATE_ENG: '11-05-2024', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 2, ID_OP: 1, N_ENG: '02', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'فاتورة رقم: 4444', OB_ENG: 'فاتورة رقم: 4444', M_ENG: 555555.27, AE_ENG: 450000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 450000000.0, SOLDE_REL: 449444444.73, DATE_ENG: '11-05-2024', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 3, ID_OP: 1, N_ENG: '03', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', OB_ENG: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', M_ENG: 202000000.0, AE_ENG: 450000000.0, TOTAL_ENG: 555555.27, SOLDE_INIT: 449444444.73, SOLDE_REL: 247444444.73, DATE_ENG: '11-05-2024', N_VISA_CB: '003', DATE_VISA_CB: '30-05-2024', ID_PIECE: null },
  { ID_ENG: 5, ID_OP: 6, N_ENG: '01', ANNEE: '2024', NAT_ENG: 'تغطية مالية', PIECE: 'مقرر التغطية المالية رقم: 02 / 2024', OB_ENG: 'مقرر تغطية المالية رقم: 02 / 2024', M_ENG: 0.0, AE_ENG: 810000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 810000.0, SOLDE_REL: 810000.0, DATE_ENG: '13-12-2024', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 6, ID_OP: 5, N_ENG: '01', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'مقرر التفريد رقم', OB_ENG: 'مقرر التفريد رقم', M_ENG: 0.0, AE_ENG: 80000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 80000000.0, SOLDE_REL: 80000000.0, DATE_ENG: '13-12-2024', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 12, ID_OP: 5, N_ENG: '02', ANNEE: '2025', NAT_ENG: 'إلتزام', PIECE: 'صفقة رقم: 20', OB_ENG: 'صفقة رقم: 20', M_ENG: 16000000.0, AE_ENG: 80000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 80000000.0, SOLDE_REL: 64000000.0, DATE_ENG: '04-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 13, ID_OP: 1, N_ENG: '04', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'صفقة رقم: 04 / 2024 في: 22 / 08 / 2024', OB_ENG: 'صفقة رقم: 04 / 2024 في: 22 / 08 / 2024', M_ENG: 50000000.0, AE_ENG: 450000000.0, TOTAL_ENG: 202555555.27, SOLDE_INIT: 247444444.73, SOLDE_REL: 197444444.73, DATE_ENG: '04-11-2024', N_VISA_CB: '014', DATE_VISA_CB: '22-11-2024', ID_PIECE: null },
  { ID_ENG: 14, ID_OP: 1, N_ENG: '05', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'صفقة رقم: 05 / 2024 في: 11 / 12 / 2024', OB_ENG: 'صفقة رقم: 05 / 2024 في: 11 / 12 / 2024', M_ENG: 77777777.0, AE_ENG: 450000000.0, TOTAL_ENG: 252555555.27, SOLDE_INIT: 197444444.73, SOLDE_REL: 119666667.73, DATE_ENG: '05-11-2024', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 15, ID_OP: 1, N_ENG: '06', ANNEE: '2024', NAT_ENG: 'إلتزام', PIECE: 'ملحق رقم: 01', OB_ENG: 'ملحق رقم: 01', M_ENG: 1000.0, AE_ENG: 450000000.0, TOTAL_ENG: 330333332.27, SOLDE_INIT: 119666667.73, SOLDE_REL: 119665667.73, DATE_ENG: '06-11-2024', N_VISA_CB: '016', DATE_VISA_CB: '30-11-2024', ID_PIECE: null },
  { ID_ENG: 16, ID_OP: 1, N_ENG: '01', ANNEE: '2025', NAT_ENG: 'إلتزام', PIECE: 'ملحق رقم: 02', OB_ENG: 'ملحق رقم: 02', M_ENG: 0.0, AE_ENG: 450000000.0, TOTAL_ENG: 330334332.27, SOLDE_INIT: 119665667.73, SOLDE_REL: 119665667.73, DATE_ENG: '12-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 17, ID_OP: 1, N_ENG: '02', ANNEE: '2025', NAT_ENG: 'إلتزام', PIECE: 'فاتورة رقم: 44', OB_ENG: 'فاتورة رقم: 44', M_ENG: 440000.0, AE_ENG: 450000000.0, TOTAL_ENG: 330334332.27, SOLDE_INIT: 119665667.73, SOLDE_REL: 119225667.73, DATE_ENG: '13-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 22, ID_OP: 1, N_ENG: '03', ANNEE: '2025', NAT_ENG: 'إلتزام', PIECE: 'إتفاقية رقم: 01', OB_ENG: 'إتفاقية رقم: 01', M_ENG: 700000.0, AE_ENG: 450000000.0, TOTAL_ENG: 330774332.27, SOLDE_INIT: 119225667.73, SOLDE_REL: 118525667.73, DATE_ENG: '28-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 26, ID_OP: 7, N_ENG: '01', ANNEE: '2025', NAT_ENG: 'تغطية مالية', PIECE: 'مقرر التغطية المالية رقم: 001 / 2025', OB_ENG: 'مقرر التغطية المالية رقم: 001 / 2025', M_ENG: 0.0, AE_ENG: 800000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 800000000.0, SOLDE_REL: 800000000.0, DATE_ENG: '31-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 27, ID_OP: 7, N_ENG: '02', ANNEE: '2025', NAT_ENG: 'تفريد', PIECE: 'مقرر التفريد رقم: 002 / 2025', OB_ENG: 'مقرر التفريد رقم: 002 / 2025', M_ENG: 0.0, AE_ENG: 800000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 800000000.0, SOLDE_REL: 800000000.0, DATE_ENG: '31-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
  { ID_ENG: 28, ID_OP: 7, N_ENG: '03', ANNEE: '2025', NAT_ENG: 'إلتزام', PIECE: 'فاتورة رقم: 55555', OB_ENG: 'فاتورة رقم: 55555', M_ENG: 700000.0, AE_ENG: 800000000.0, TOTAL_ENG: 0.0, SOLDE_INIT: 800000000.0, SOLDE_REL: 799300000.0, DATE_ENG: '31-01-2025', N_VISA_CB: null, DATE_VISA_CB: null, ID_PIECE: null },
];

export const lots: Lot[] = [
    { ID_LOT: 1, ID_OP: 1, N_LOT: '01', INT_LOT: 'entretien du chemin reliant la rn 09 et cc sur 11 kms', M_INIT: 202001000.0, M_FIN: 202001000.0, VALIDER: 1, BEN_LOT: 'عبد الجبار المقاول' },
    { ID_LOT: 2, ID_OP: 1, N_LOT: '02', INT_LOT: 'hfhjkghdfjkhgjkqhjkgqshjkghjkhqgjkh', M_INIT: 7000000.0, M_FIN: 7000000.0, VALIDER: 1, BEN_LOT: 'عبد الجبار المقاول' },
    { ID_LOT: 3, ID_OP: 5, N_LOT: '01', INT_LOT: 'hghjghjghjghjghjghjghjghjgjh', M_INIT: 44444.0, M_FIN: 444444.0, VALIDER: 1, BEN_LOT: 'عبد الجبار المقاول' },
    { ID_LOT: 4, ID_OP: 1, N_LOT: 'L01', INT_LOT: 'مراقبة الأشغال الطرق البلدية', M_INIT: null, M_FIN: null, VALIDER: 1, BEN_LOT: 'رابح ماجر عبد الجبار' },
    { ID_LOT: 5, ID_OP: 6, N_LOT: '01', INT_LOT: 'tgyuuytuytuytuytuytuytuyt', M_INIT: 555555.0, M_FIN: 555555.0, VALIDER: 0, BEN_LOT: null },
    { ID_LOT: 6, ID_OP: 6, N_LOT: '02', INT_LOT: 'llllllllllllllllllll', M_INIT: 55555.0, M_FIN: 5555.0, VALIDER: 0, BEN_LOT: null },
    { ID_LOT: 7, ID_OP: 2, N_LOT: '01', INT_LOT: 'fhfhfhfgh', M_INIT: 4444.0, M_FIN: 4444.0, VALIDER: 0, BEN_LOT: null },
    { ID_LOT: 8, ID_OP: 2, N_LOT: '02', INT_LOT: 'ffffffffffffffffffffffffffffffff', M_INIT: 888888.0, M_FIN: 888888.0, VALIDER: 0, BEN_LOT: null },
    { ID_LOT: 9, ID_OP: 1, N_LOT: '03', INT_LOT: 'entretien rn', M_INIT: null, M_FIN: null, VALIDER: 1, BEN_LOT: 'qfjdhsqjhfj' },
    { ID_LOT: 10, ID_OP: 7, N_LOT: '01', INT_LOT: 'صيانة الطريق الولائي رقم 12', M_INIT: 40000000.0, M_FIN: 40000000.0, VALIDER: 0, BEN_LOT: null },
    { ID_LOT: 11, ID_OP: 1, N_LOT: '04', INT_LOT: 'ENTRETIEN DES CHEMINS CC', M_INIT: 55555.0, M_FIN: 55555.0, VALIDER: 1, BEN_LOT: 'رابح ماجر عبد الجبار' },
    { ID_LOT: 12, ID_OP: 1, N_LOT: '05', INT_LOT: 'EEEEEEEEEE', M_INIT: 14555555.0, M_FIN: 14555555.0, VALIDER: 1, BEN_LOT: 'sarl mokhtari' }
];

export const lotPieces: LotPiece[] = [
    { ID_LOT_PIECE: 3, ID_PIECE: 4, N_LOT: '03', INT_LOT: 'entretien rn' },
    { ID_LOT_PIECE: 5, ID_PIECE: 2, N_LOT: '01', INT_LOT: 'entretien du chemin reliant la rn 09 et cc sur 11 kms' },
    { ID_LOT_PIECE: 6, ID_PIECE: 2, N_LOT: '02', INT_LOT: 'hfhjkghdfjkhgjkqhjkgqshjkghjkhqgjkh' },
    { ID_LOT_PIECE: 7, ID_PIECE: 24, N_LOT: '01', INT_LOT: 'hghjghjghjghjghjghjghjghjgjh' },
    { ID_LOT_PIECE: 8, ID_PIECE: 21, N_LOT: 'L01', INT_LOT: 'مراقبة الأشغال الطرق البلدية' },
    { ID_LOT_PIECE: 9, ID_PIECE: 20, N_LOT: '04', INT_LOT: 'ENTRETIEN DES CHEMINS CC' },
    { ID_LOT_PIECE: 10, ID_PIECE: 33, N_LOT: '05', INT_LOT: 'EEEEEEEEEE' }
];

export const operations: Op[] = [
    { ID_OP: 1, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '23', ND: '001', N_OP: 'N.1.024.090.02.2048.000.048.23.001', N_OPA: 'NE.5.531.1.214.248.01.21.09', C_CAT: '31000', INT_OP: 'RENFORCEMENT DE LA RN 90 DU PK 131+000 AU PK 137+000 SUR 11 KMS ET DE LA RN 04 SUR 0,9 KM DU PK 244+400 AU PK 245+300', AE_INT: 450000000.0, AE_FIN: 450000000.0, CP_INT: 450000000.0, CP_FIN: 450000000.0, isClosed: false },
    { ID_OP: 2, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '23', ND: '002', N_OP: 'N.1.024.090.02.2048.000.048.23.002', N_OPA: '', C_CAT: '31000', INT_OP: 'ENT', AE_INT: 50000000.0, AE_FIN: 50000000.0, CP_INT: 50000000.0, CP_FIN: 50000000.0, isClosed: false },
    { ID_OP: 3, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '23', ND: '003', N_OP: 'N.1.024.090.02.2048.000.048.23.003', N_OPA: null, C_CAT: '31000', INT_OP: 'hjgjghjgjhjk', AE_INT: 15522222.0, AE_FIN: 15522222.0, CP_INT: 5000000.0, CP_FIN: 5000000.0, isClosed: false },
    { ID_OP: 4, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '24', ND: '004', N_OP: 'N.1.024.090.02.2048.000.048.24.004', N_OPA: null, C_CAT: '31000', INT_OP: 'صيانة طرق', AE_INT: 555555555.0, AE_FIN: 555555555.0, CP_INT: 444444444.0, CP_FIN: 444444444.0, isClosed: false },
    { ID_OP: 5, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '24', ND: '005', N_OP: 'N.1.024.090.02.2048.000.048.24.005', N_OPA: null, C_CAT: '31000', INT_OP: 'entretien des cw', AE_INT: 80000000.0, AE_FIN: 80000000.0, CP_INT: 80000000.0, CP_FIN: 80000000.0, isClosed: false },
    { ID_OP: 6, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '24', ND: '006', N_OP: 'N.1.024.090.02.2048.000.048.24.006', N_OPA: null, C_CAT: '31000', INT_OP: 'ttttttttttttttttttttttttttttttتننتنمتمنتمنتنمتمن', AE_INT: 800000.0, AE_FIN: 810000.0, CP_INT: 800000.0, CP_FIN: 810000.0, isClosed: false },
    { ID_OP: 7, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '25', ND: '001', N_OP: 'N.1.024.090.02.2048.000.048.25.001', N_OPA: null, C_CAT: '31000', INT_OP: 'صيانة الطرق الولائية 2025', AE_INT: 800000000.0, AE_FIN: 800000000.0, CP_INT: 800000000.0, CP_FIN: 800000000.0, isClosed: false },
    { ID_OP: 10, TP: 'N', NF: '1', POR: '024', PROG: '090', SPROG: '02', ACTION: '2048', SACTION: '000', ET: '048', ANNEE: '25', ND: '009', N_OP: 'N.1.024.090.02.2048.000.048.25.009', N_OPA: '', C_CAT: '31000', INT_OP: 'SHDHJDSFJ', AE_INT: 645000.0, AE_FIN: 645000.0, CP_INT: 555.0, CP_FIN: 23333.0, isClosed: false }
];

export const ods: Ods[] = [
  { ID_ODS: 1, ID_PIECE: 2, N_ODS: '01/2024', DATE_ODS: '15-10-2024', NAT_ODS: 'انطلاق الأشغال', DATE_NAT_ODS: '20-10-2024' },
  { ID_ODS: 2, ID_PIECE: 2, N_ODS: '02/2024', DATE_ODS: '10-12-2024', NAT_ODS: 'وقف الأشغال', DATE_NAT_ODS: '15-12-2024' },
  { ID_ODS: 3, ID_PIECE: 2, N_ODS: '03/2025', DATE_ODS: '05-01-2025', NAT_ODS: 'استئناف الأشغال', DATE_NAT_ODS: '10-01-2025' },
  { ID_ODS: 4, ID_PIECE: 4, N_ODS: '01/2024', DATE_ODS: '01-09-2024', NAT_ODS: 'انطلاق الأشغال', DATE_NAT_ODS: '05-09-2024' },
  { ID_ODS: 5, ID_PIECE: 5, N_ODS: '01/2024', DATE_ODS: '15-12-2024', NAT_ODS: 'انطلاق الأشغال', DATE_NAT_ODS: '20-12-2024' }
];

export const payments: Pai[] = [
    { ID_PAI: 7, ID_OP: 1, ID_ENG: 2, N_FPAI: '01', ANNEE: '2024', DATE_PAI: '13-01-2024', N_FENG: '2024/02', PIECE_INIT: 'فاتورة رقم: 4444', PIECE: 'فاتورة رقم: 4444', M_PAI: 555555.27, AN_SOLDE: 0.0, TOTAL_PAI: 555555.27, MOD_PAI: 'بنكي', N_MANDAT: '001', DATE_MANDAT: '13-01-2024', DATE_ADMIS: '30-01-2024', TV_CUMULE: 0.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 8, ID_OP: 1, ID_ENG: 3, N_FPAI: '02', ANNEE: '2024', DATE_PAI: '13-01-2024', N_FENG: '2024/03', PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', PIECE: 'وضعية الأشغال رقم: 01 في: 04 / 11 / 2024', M_PAI: 5000000.0, AN_SOLDE: 555555.27, TOTAL_PAI: 5555555.27, MOD_PAI: 'بنكي', N_MANDAT: '002', DATE_MANDAT: '14-02-2024', DATE_ADMIS: '30-02-2024', TV_CUMULE: 0.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 9, ID_OP: 1, ID_ENG: 3, N_FPAI: '03', ANNEE: '2024', DATE_PAI: '13-01-2024', N_FENG: '2024/03', PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', PIECE: 'وضعية الأشغال رقم: 02 في: 11', M_PAI: 777777.0, AN_SOLDE: 5555555.27, TOTAL_PAI: 6333332.27, MOD_PAI: 'بنكي', N_MANDAT: '003', DATE_MANDAT: '15-03-2024', DATE_ADMIS: '30-03-2024', TV_CUMULE: 0.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 11, ID_OP: 1, ID_ENG: 3, N_FPAI: '01', ANNEE: '2025', DATE_PAI: '17-01-2025', N_FENG: '2024/03', PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', PIECE: 'وضعية الأشغال رقم: 03 في: 11 / 06 / 2024', M_PAI: 78999999.0, AN_SOLDE: 6333332.27, TOTAL_PAI: 85333331.27, MOD_PAI: 'بنكي', N_MANDAT: '004', DATE_MANDAT: '17-01-2025', DATE_ADMIS: '30-01-2025', TV_CUMULE: null, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 13, ID_OP: 1, ID_ENG: 3, N_FPAI: '02', ANNEE: '2025', DATE_PAI: '28-01-2025', N_FENG: '2024/03', PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', PIECE: 'وضعية الأشغال رقم: 04 في: 13 / 12 / 2024', M_PAI: 120000.0, AN_SOLDE: 85333331.27, TOTAL_PAI: 85453331.27, MOD_PAI: 'بنكي', N_MANDAT: '006', DATE_MANDAT: '31-01-2025', DATE_ADMIS: '02-02-2025', TV_CUMULE: 370000.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 18, ID_OP: 1, ID_ENG: 17, N_FPAI: '03', ANNEE: '2025', DATE_PAI: '31-01-2025', N_FENG: '2025/02', PIECE_INIT: null, PIECE: 'فاتورة رقم: 44', M_PAI: 440000.0, AN_SOLDE: 85453331.27, TOTAL_PAI: 85893331.27, MOD_PAI: 'بنكي', N_MANDAT: null, DATE_MANDAT: null, DATE_ADMIS: null, TV_CUMULE: 0.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null },
    { ID_PAI: 19, ID_OP: 7, ID_ENG: 28, N_FPAI: '01', ANNEE: '2025', DATE_PAI: '31-01-2025', N_FENG: '2025/03', PIECE_INIT: null, PIECE: 'فاتورة رقم: 55555', M_PAI: 700000.0, AN_SOLDE: 0.0, TOTAL_PAI: 700000.0, MOD_PAI: 'بنكي', N_MANDAT: '55', DATE_MANDAT: '31-01-2025', DATE_ADMIS: '10-02-2025', TV_CUMULE: 0.0, TV_N_FIN: 0.0, AV_F: 0.0, AV_AP: 0.0, R_G: 0.0, PENALITE: 0.0, REM_AV_F: 0.0, REM_AV_AP: 0.0, T_PERCU: 0.0, ID_PIECE: null }
];

export const pieces: Piece[] = [
    { ID_PIECE: 2, NAT_PIECE: 'صفقة', ID_PIECE_INIT: null, PIECE_INIT: null, ID_OP: 1, PIECE: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', BEN: 'عبد الجبار المقاول', M_PIECE: 202000000.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: '5555/2023', DATE_VISA_CM: '21-11-2024', SAI_ENG: 1, SAI_PAI: 0 },
    { ID_PIECE: 3, NAT_PIECE: 'فاتورة', ID_PIECE_INIT: null, PIECE_INIT: '', ID_OP: 1, PIECE: 'فاتورة رقم: 4444', BEN: 'رابح ماجر عبد الجبار', M_PIECE: 555555.27, C_SCAT: '31412', INT_RUBR: 'الإشهار', VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 1, SAI_PAI: 1 },
    { ID_PIECE: 4, NAT_PIECE: 'صفقة', ID_PIECE_INIT: null, PIECE_INIT: null, ID_OP: 1, PIECE: 'صفقة رقم: 04 / 2024 في: 22 / 08 / 2024', BEN: 'qfjdhsqjhfj', M_PIECE: 50000000.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: '222/2024', DATE_VISA_CM: '11-11-2024', SAI_ENG: 1, SAI_PAI: 0 },
    { ID_PIECE: 5, NAT_PIECE: 'صفقة', ID_PIECE_INIT: null, PIECE_INIT: 'صفقة رقم: 02 / 2024 في: 11 / 12 / 2024', ID_OP: 2, PIECE: 'صفقة رقم: 02 / 2024 في: 11 / 12 / 2024', BEN: 'رابح ماجر عبد الجبار', M_PIECE: 55555555.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: '555/2024', DATE_VISA_CM: '22-01-2024', SAI_ENG: 0, SAI_PAI: 0 },
    { ID_PIECE: 6, NAT_PIECE: 'صفقة', ID_PIECE_INIT: null, PIECE_INIT: null, ID_OP: 2, PIECE: 'صفقة رقم: 22 / 2024', BEN: 'عبد الجبار المقاول', M_PIECE: 25550000.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: '2222/2024', DATE_VISA_CM: '11-10-2024', SAI_ENG: 0, SAI_PAI: 0 },
    { ID_PIECE: 11, NAT_PIECE: 'مقرر', ID_PIECE_INIT: null, PIECE_INIT: null, ID_OP: 5, PIECE: 'مقرر التفريد رقم', BEN: null, M_PIECE: 80000000.0, C_SCAT: '31412', INT_RUBR: null, VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 1, SAI_PAI: 0 },
    { ID_PIECE: 12, NAT_PIECE: 'وضعية الأشغال', ID_PIECE_INIT: 2, PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', ID_OP: 1, PIECE: 'وضعية الأشغال رقم: 01 في: 04 / 11 / 2024', BEN: 'عبد الجبار المقاول', M_PIECE: 5000000.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 0, SAI_PAI: 1 },
    { ID_PIECE: 13, NAT_PIECE: 'وضعية الأشغال', ID_PIECE_INIT: 2, PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', ID_OP: 1, PIECE: 'وضعية الأشغال رقم: 02 في: 11', BEN: 'عبد الجبار المقاول', M_PIECE: 777777.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 0, SAI_PAI: 1 },
    { ID_PIECE: 14, NAT_PIECE: 'وضعية الأشغال', ID_PIECE_INIT: 2, PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', ID_OP: 1, PIECE: 'وضعية الأشغال رقم: 03 في: 11 / 06 / 2024', BEN: 'عبد الجبار المقاول', M_PIECE: 78999999.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 0, SAI_PAI: 1 },
    { ID_PIECE: 15, NAT_PIECE: 'وضعية الأشغال', ID_PIECE_INIT: 5, PIECE_INIT: 'صفقة رقم: 02 / 2024 في: 11 / 12 / 2024', ID_OP: 2, PIECE: 'وضعية الأشغال رقم: 01 في: 22 / 04 / 2024', BEN: 'رابح ماجر عبد الجبار', M_PIECE: 55555555.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 0, SAI_PAI: 0 },
    { ID_PIECE: 16, NAT_PIECE: 'مقرر', ID_PIECE_INIT: null, PIECE_INIT: null, ID_OP: 6, PIECE: 'مقرر التغطية المالية رقم: 02 / 2024', BEN: null, M_PIECE: 810000.0, C_SCAT: '31412', INT_RUBR: null, VISA_CM: null, DATE_VISA_CM: null, SAI_ENG: 1, SAI_PAI: 0 },
    { ID_PIECE: 19, NAT_PIECE: 'ملحق', ID_PIECE_INIT: 2, PIECE_INIT: 'صفقة رقم: 01 / 2024 في: 02 / 10 / 2024', ID_OP: 1, PIECE: 'ملحق رقم: 01', BEN: 'عبد الجبار المقاول', M_PIECE: 1000.0, C_SCAT: '31412', INT_RUBR: 'الأشغال العمومية', VISA_CM: '016', DATE_VISA_CM: '30-11-2024', SAI_ENG: 1, SAI_PAI: 0 }
];

// Fix: Add missing exports for programs, subPrograms, subCategories, and portfolios
export const programs: Prog[] = [
  { ID_PROG: 1, PROG: '090', INT_PROG: 'برنامج صيانة الطرق الوطنية' },
  { ID_PROG: 2, PROG: '091', INT_PROG: 'برنامج صيانة الطرق الولائية' }
];

export const subPrograms: Sprog[] = [
  { ID_SPROG: 1, PROG: '090', SPROG: '01', INT_SPROG: 'صيانة وقائية للطرق الوطنية' },
  { ID_SPROG: 2, PROG: '090', SPROG: '02', INT_SPROG: 'صيانة استعجالية للطرق الوطنية' },
  { ID_SPROG: 3, PROG: '091', SPROG: '01', INT_SPROG: 'صيانة دورية للطرق الولائية' }
];

export const subCategories: Scat[] = [
  { ID_SCAT: 1, C_CAT: '31000', C_SCAT: '31412', INT_SCAT: 'أشغال الطرق و الجسور' },
  { ID_SCAT: 2, C_CAT: '32000', C_SCAT: '32100', INT_SCAT: 'دراسات و متابعة' }
];

export const portfolios: Por[] = [
    { ID_POR: 1, ORD: '3048', POR: '024', INT_PORT: 'مديرية الأشغال العمومية', DIR: 'DTP RELIZANE', ACTION: '2048', INT_ACTION: 'صيانة الطرق', SACTION: '000', INT_SACTION: null }
];