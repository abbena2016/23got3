
export interface Ben {
    ID_BEN: number;
    BEN: string | null;
    ADRESSE: string | null;
    N_COMPTE: string | null;
    BANQUE: string | null;
    RC: string | null;
    CODEF: string | null;
}

export interface Cat {
    ID_CAT: number;
    C_CAT: string | null;
    INT_CAT: string | null;
}

export interface Eng {
    ID_ENG: number;
    ID_OP: number | null;
    N_ENG: string | null;
    ANNEE: string | null;
    NAT_ENG: string | null;
    PIECE: string | null;
    OB_ENG: string | null;
    M_ENG: number | null;
    AE_ENG: number | null;
    TOTAL_ENG: number | null;
    SOLDE_INIT: number | null;
    SOLDE_REL: number | null;
    DATE_ENG: string | null;
    N_VISA_CB: string | null;
    DATE_VISA_CB: string | null;
    ID_PIECE: number | null;
}

export interface Lot {
    ID_LOT: number;
    ID_OP: number | null;
    N_LOT: string | null;
    INT_LOT: string | null;
    M_INIT: number | null;
    M_FIN: number | null;
    VALIDER: boolean | number | null;
    BEN_LOT: string | null;
}

export interface LotPiece {
    ID_LOT_PIECE: number;
    ID_PIECE: number | null;
    N_LOT: string | null;
    INT_LOT: string | null;
}

export interface Op {
    ID_OP: number;
    TP: string | null;
    NF: string | null;
    POR: string | null;
    PROG: string | null;
    SPROG: string | null;
    ACTION: string | null;
    SACTION: string | null;
    ET: string | null;
    ANNEE: string | null;
    ND: string | null;
    N_OP: string | null;
    N_OPA: string | null;
    C_CAT: string | null;
    INT_OP: string | null;
    AE_INT: number | null;
    AE_FIN: number | null;
    CP_INT: number | null;
    CP_FIN: number | null;
    isClosed?: boolean;
}

export interface Ods {
    ID_ODS: number;
    ID_PIECE: number;
    N_ODS: string | null;
    DATE_ODS: string | null;
    NAT_ODS: string | null; 
    DATE_NAT_ODS: string | null;
}

export interface Pai {
    ID_PAI: number;
    ID_OP: number | null;
    ID_ENG: number | null;
    N_FPAI: string | null;
    ANNEE: string | null;
    DATE_PAI: string | null;
    N_FENG: string | null;
    PIECE_INIT: string | null;
    PIECE: string | null;
    M_PAI: number | null;
    AN_SOLDE: number | null;
    TOTAL_PAI: number | null;
    MOD_PAI: string | null;
    N_MANDAT: string | null;
    DATE_MANDAT: string | null;
    DATE_ADMIS: string | null;
    TV_CUMULE: number | null;
    TV_N_FIN: number | null;
    AV_F: number | null;
    AV_AP: number | null;
    R_G: number | null;
    PENALITE: number | null;
    REM_AV_F: number | null;
    REM_AV_AP: number | null;
    T_PERCU: number | null;
    ID_PIECE: number | null;
}

export interface Piece {
    ID_PIECE: number;
    NAT_PIECE: string | null;
    ID_PIECE_INIT: number | null;
    PIECE_INIT: string | null;
    ID_OP: number | null;
    PIECE: string | null;
    BEN: string | null;
    M_PIECE: number | null;
    C_SCAT: string | null;
    INT_RUBR: string | null;
    VISA_CM: string | null;
    DATE_VISA_CM: string | null;
    SAI_ENG: boolean | number | null;
    SAI_PAI: boolean | number | null;
}

export interface Por {
    ID_POR: number;
    ORD: string | null;
    POR: string | null;
    INT_PORT: string | null;
    DIR: string | null;
    ACTION: string | null;
    INT_ACTION: string | null;
    SACTION: string | null;
    INT_SACTION: string | null;
}

export interface Prog {
    ID_PROG: number;
    PROG: string | null;
    INT_PROG: string | null;
}

export interface Rub {
    ID_RUB: number;
    C_SCAT: string | null;
    INT_RUB: string | null;
    M_INIT: number | null;
    M_FIN: number | null;
    ID_OP: number | null;
}

export interface Rubr {
    ID_RUBR: number;
    INT_RUBR: string | null;
    M_INIT: number | null;
    M_FIN: number | null;
    ID_OP: number | null;
}

export interface Rubrique {
    ID_RUBRIQUE: number;
    RUBRIQUE: string | null;
}

export interface Scat {
    ID_SCAT: number;
    C_CAT: string | null;
    C_SCAT: string | null;
    INT_SCAT: string | null;
}

export interface Sprog {
    ID_SPROG: number;
    PROG: string | null;
    SPROG: string | null;
    INT_SPROG: string | null;
}