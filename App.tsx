
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import * as mockData from './data/mockData';
import type { Op, Eng, Pai, Lot, Piece, Ben, Prog, Sprog, Cat, Scat, Por, LotPiece, Ods } from './types';
import Card from './components/Card';
import { ArrowRightIcon, CloseIcon } from './components/icons';
import { tajawalFont } from './utils/tajawalFont';
import { amiriFont } from './utils/amiriFont';


const formatCurrency = (value: number | null | undefined) => {
    if (value === null || value === undefined) return 'N/A';
    return new Intl.NumberFormat('fr-DZ', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
};

const smartFormatDate = (input: string | null | undefined): string => {
    if (!input?.trim()) return '';

    // Replace common separators with a standard one and filter out empty parts
    const parts = input.replace(/[.\/\s]/g, '-').split('-').filter(Boolean);

    if (parts.length === 3) {
        let [day, month, year] = parts;

        day = day.padStart(2, '0');
        month = month.padStart(2, '0');

        if (year.length === 2) {
            const yearNum = parseInt(year, 10);
            year = yearNum > 50 ? `19${year}` : `20${year}`;
        }

        return `${day}/${month}/${year}`;
    }

    const digits = input.replace(/\D/g, '');
    if (digits.length === 8) { // DDMMYYYY
        return `${digits.substring(0, 2)}/${digits.substring(2, 4)}/${digits.substring(4, 8)}`;
    }
    if (digits.length === 6) { // DDMMAA
        const day = digits.substring(0, 2);
        const month = digits.substring(2, 4);
        const yearSuffix = digits.substring(4, 6);
        const year = parseInt(yearSuffix, 10) > 50 ? `19${yearSuffix}` : `20${yearSuffix}`;
        return `${day}/${month}/${year}`;
    }
    
    return input;
};

// --- Arabic Number to Words Converter ---
const tafqit = (number: number | null | undefined): string => {
    if (number === null || number === undefined) return '';

    const toWords = (num: number): string => {
        const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
        const tens = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
        const teens = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];

        if (num === 0) return 'صفر';

        let words = '';

        if (num >= 1000000000) {
            words += toWords(Math.floor(num / 1000000000)) + ' مليار ';
            num %= 1000000000;
        }

        if (num >= 1000000) {
            const millions = Math.floor(num / 1000000);
            if(millions === 1) words += 'مليون ';
            else if (millions === 2) words += 'مليونان ';
            else if (millions > 2 && millions < 11) words += toWords(millions) + ' ملايين ';
            else words += toWords(millions) + ' مليون ';
            num %= 1000000;
        }

        if (num >= 1000) {
            const thousands = Math.floor(num / 1000);
            if (thousands === 1) words += 'ألف ';
            else if (thousands === 2) words += 'ألفان ';
            else if (thousands >= 3 && thousands <= 10) words += toWords(thousands) + ' آلاف ';
            else words += toWords(thousands) + ' ألف ';
            num %= 1000;
        }

        if (num >= 100) {
            const hundreds = Math.floor(num / 100);
            if (hundreds === 1) words += 'مائة ';
            else if (hundreds === 2) words += 'مائتان ';
            else words += ones[hundreds] + 'مائة ';
            num %= 100;
        }

        if (num > 0) {
            if (words !== '') words += 'و ';
            if (num < 10) {
                words += ones[num];
            } else if (num < 20) {
                words += teens[num - 10];
            } else {
                const unit = num % 10;
                const ten = Math.floor(num / 10);
                words += ones[unit];
                if (unit > 0) words += ' و ';
                words += tens[ten];
            }
        }

        return words.trim();
    };

    const numStr = number.toFixed(2);
    const [integerPart, decimalPart] = numStr.split('.').map(part => parseInt(part, 10));

    let result = toWords(integerPart) + ' دينار';
    if (decimalPart > 0) {
        result += ' و ' + toWords(decimalPart) + ' سنتيم';
    }
    
    // Capitalize first letter logic might be different for Arabic
    return result;
};


// --- Modal Component ---
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300" 
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-auto transform transition-transform duration-300 scale-95 max-h-[90vh] flex flex-col" 
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-5 border-b border-slate-200 sticky top-0 bg-white rounded-t-xl z-10">
                    <h3 className="text-xl font-bold text-slate-800">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400 rounded-full p-1">
                        <span className="sr-only">إغلاق</span>
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};


// --- Form & Confirmation Components ---

const DeleteConfirmation: React.FC<{ data: any; onConfirm: () => void; onClose: () => void }> = ({ data, onConfirm, onClose }) => (
    <div>
        <p className="text-slate-600">هل أنت متأكد من حذف "{data.entityName}"؟ لا يمكن التراجع عن هذا الإجراء.</p>
        <div className="flex justify-end space-x-4 mt-8 space-x-reverse">
            <button onClick={onClose} className="px-5 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300">إلغاء</button>
            <button onClick={onConfirm} className="px-5 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">تأكيد الحذف</button>
        </div>
    </div>
);

const formInputClass = "w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-right bg-sky-50 text-slate-900 disabled:bg-slate-200 disabled:text-slate-500";
const formLabelClass = "block text-sm font-medium text-slate-700 mb-1";

// --- Lot Form Component ---
interface LotFormProps {
    onSave: (data: Partial<Lot>) => void;
    onClose: () => void;
    initialData?: Partial<Lot> | null;
    beneficiaries: Ben[];
    allLots: Lot[];
    operations: Op[];
}

const LotForm: React.FC<LotFormProps> = ({ onSave, onClose, initialData = null, beneficiaries, allLots, operations }) => {
    const [formData, setFormData] = useState({
        ID_OP: initialData?.ID_OP || '',
        N_LOT: initialData?.N_LOT || '',
        INT_LOT: initialData?.INT_LOT || '',
        M_INIT: initialData?.M_INIT || 0,
        M_FIN: initialData?.M_FIN || 0,
        BEN_LOT: initialData?.BEN_LOT || '',
        VALIDER: initialData?.VALIDER ?? 1,
    });

    useEffect(() => {
        // Auto-generate lot number only for new lots and when an operation is selected
        if (!initialData?.ID_LOT && formData.ID_OP) {
            const opLots = allLots.filter(lot => lot.ID_OP === Number(formData.ID_OP));
            const numericLots = opLots
                .map(lot => parseInt(lot.N_LOT || '0', 10))
                .filter(num => !isNaN(num) && num > 0);
            
            const maxLotNum = numericLots.length > 0 ? Math.max(...numericLots) : 0;
            const newLotNum = (maxLotNum + 1).toString().padStart(2, '0');
            
            setFormData(prev => ({ ...prev, N_LOT: newLotNum }));
        }
    }, [initialData, formData.ID_OP, allLots]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'VALIDER') {
             setFormData(prev => ({ ...prev, [name]: parseInt(value, 10) }));
        } else {
             setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            ID_OP: Number(formData.ID_OP),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="ID_OP" className={formLabelClass}>العملية</label>
                <select id="ID_OP" name="ID_OP" value={formData.ID_OP!} onChange={handleChange} className={formInputClass} required disabled={!!initialData?.ID_OP}>
                    <option value="">-- اختر عملية --</option>
                    {operations.map(op => (
                        <option key={op.ID_OP} value={op.ID_OP}>{op.N_OP}</option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="N_LOT" className={formLabelClass}>رقم الحصة</label>
                <input type="text" id="N_LOT" name="N_LOT" value={formData.N_LOT!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div>
                <label htmlFor="INT_LOT" className={formLabelClass}>موضوع الحصة</label>
                <textarea id="INT_LOT" name="INT_LOT" value={formData.INT_LOT!} onChange={handleChange} className={formInputClass} required rows={3} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="M_INIT" className={formLabelClass}>المبلغ الأولي</label>
                    <input type="number" step="0.01" id="M_INIT" name="M_INIT" value={formData.M_INIT ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="M_FIN" className={formLabelClass}>المبلغ النهائي</label>
                    <input type="number" step="0.01" id="M_FIN" name="M_FIN" value={formData.M_FIN ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
            </div>
             <div>
                <label htmlFor="BEN_LOT" className={formLabelClass}>المستفيد</label>
                <select id="BEN_LOT" name="BEN_LOT" value={formData.BEN_LOT!} onChange={handleChange} className={formInputClass}>
                    <option value="">-- اختر مستفيد --</option>
                    {beneficiaries.map(ben => (
                        <option key={ben.ID_BEN} value={ben.BEN!}>{ben.BEN}</option>
                    ))}
                </select>
            </div>
            <div>
                <label className={formLabelClass}>منحت الحصة</label>
                <div className="flex items-center space-x-6 space-x-reverse mt-2 bg-sky-50 p-3 rounded-md border border-slate-300">
                    <label htmlFor="valider_true" className="flex items-center cursor-pointer">
                        <input type="radio" id="valider_true" name="VALIDER" value="1" checked={formData.VALIDER == 1} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                        <span className="mr-2 text-sm text-slate-700">منحت</span>
                    </label>
                    <label htmlFor="valider_false" className="flex items-center cursor-pointer">
                        <input type="radio" id="valider_false" name="VALIDER" value="0" checked={formData.VALIDER == 0} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                        <span className="mr-2 text-sm text-slate-700">لم تمنح</span>
                    </label>
                </div>
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- Program Form ---
interface ProgramFormProps {
    onSave: (data: Partial<Prog>) => void;
    onClose: () => void;
    initialData?: Prog | null;
}
const ProgramForm: React.FC<ProgramFormProps> = ({ onSave, onClose, initialData = null }) => {
    const [formData, setFormData] = useState({
        PROG: initialData?.PROG || '',
        INT_PROG: initialData?.INT_PROG || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="PROG" className={formLabelClass}>رقم البرنامج</label>
                <input type="text" id="PROG" name="PROG" value={formData.PROG!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div>
                <label htmlFor="INT_PROG" className={formLabelClass}>عنوان البرنامج</label>
                <input type="text" id="INT_PROG" name="INT_PROG" value={formData.INT_PROG!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- Sub-Program Form ---
interface SubProgramFormProps {
    onSave: (data: Partial<Sprog>) => void;
    onClose: () => void;
    initialData?: Partial<Sprog> | null;
    programs: Prog[];
}
const SubProgramForm: React.FC<SubProgramFormProps> = ({ onSave, onClose, initialData = null, programs }) => {
    const [formData, setFormData] = useState({
        PROG: initialData?.PROG || '',
        SPROG: initialData?.SPROG || '',
        INT_SPROG: initialData?.INT_SPROG || '',
    });
    const sprogInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setTimeout(() => sprogInputRef.current?.focus(), 100);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="PROG_for_sprog" className={formLabelClass}>البرنامج</label>
                <select id="PROG_for_sprog" name="PROG" value={formData.PROG!} onChange={handleChange} className={formInputClass} required>
                    <option value="">-- اختر برنامج --</option>
                    {programs.map(p => (
                        <option key={p.ID_PROG} value={p.PROG!}>
                            {p.PROG} - {p.INT_PROG}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="SPROG" className={formLabelClass}>رقم البرنامج الفرعي</label>
                <input type="text" id="SPROG" name="SPROG" value={formData.SPROG!} onChange={handleChange} className={formInputClass} required ref={sprogInputRef} />
            </div>
            <div>
                <label htmlFor="INT_SPROG" className={formLabelClass}>عنوان البرنامج الفرعي</label>
                <input type="text" id="INT_SPROG" name="INT_SPROG" value={formData.INT_SPROG!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- Beneficiary Form ---
interface BeneficiaryFormProps {
    onSave: (data: Partial<Ben>) => void;
    onClose: () => void;
    initialData?: Ben | null;
}
const BeneficiaryForm: React.FC<BeneficiaryFormProps> = ({ onSave, onClose, initialData = null }) => {
    const [formData, setFormData] = useState({
        BEN: initialData?.BEN || '',
        ADRESSE: initialData?.ADRESSE || '',
        N_COMPTE: initialData?.N_COMPTE || '',
        BANQUE: initialData?.BANQUE || '',
        RC: initialData?.RC || '',
        CODEF: initialData?.CODEF || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="BEN" className={formLabelClass}>اسم المستفيد</label>
                <input type="text" id="BEN" name="BEN" value={formData.BEN!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div>
                <label htmlFor="ADRESSE" className={formLabelClass}>العنوان</label>
                <input type="text" id="ADRESSE" name="ADRESSE" value={formData.ADRESSE!} onChange={handleChange} className={formInputClass} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="N_COMPTE" className={formLabelClass}>رقم الحساب</label>
                    <input type="text" id="N_COMPTE" name="N_COMPTE" value={formData.N_COMPTE!} onChange={handleChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="BANQUE" className={formLabelClass}>البنك</label>
                    <input type="text" id="BANQUE" name="BANQUE" value={formData.BANQUE!} onChange={handleChange} className={formInputClass} />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="RC" className={formLabelClass}>السجل التجاري (RC)</label>
                    <input type="text" id="RC" name="RC" value={formData.RC!} onChange={handleChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="CODEF" className={formLabelClass}>المعرف الجبائي (CODEF)</label>
                    <input type="text" id="CODEF" name="CODEF" value={formData.CODEF!} onChange={handleChange} className={formInputClass} />
                </div>
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};


// --- Engagement Form Component ---
interface EngagementFormProps {
    onSave: (data: Partial<Eng>) => void;
    onClose: () => void;
    initialData?: Partial<Eng> | null;
    opId: number;
    pieces: Piece[];
    engagements: Eng[];
}

const EngagementForm: React.FC<EngagementFormProps> = ({ onSave, onClose, initialData = null, opId, pieces, engagements }) => {
    const [formData, setFormData] = useState({
        N_ENG: initialData?.N_ENG || '',
        ANNEE: initialData?.ANNEE || new Date().getFullYear().toString(),
        NAT_ENG: initialData?.NAT_ENG || 'إلتزام',
        PIECE: initialData?.PIECE || '',
        OB_ENG: initialData?.OB_ENG || '',
        M_ENG: initialData?.M_ENG || 0,
        DATE_ENG: initialData?.DATE_ENG || '',
        N_VISA_CB: initialData?.N_VISA_CB || '',
        DATE_VISA_CB: initialData?.DATE_VISA_CB || '',
    });
    const [selectedPieceNature, setSelectedPieceNature] = useState('');
    const [originalPiece, setOriginalPiece] = useState<Piece | null>(null);

    const subjectRef = useRef<HTMLTextAreaElement>(null);
    
    useEffect(() => {
        if (!initialData && formData.ANNEE) {
            const engagementsForYear = engagements.filter(e => e.ANNEE === formData.ANNEE && e.ID_OP === opId);
            const maxEngNum = engagementsForYear.reduce((max, e) => {
                const num = parseInt(e.N_ENG || '0', 10);
                return num > max ? num : max;
            }, 0);
            const newEngNum = (maxEngNum + 1).toString().padStart(2, '0');
            setFormData(prev => ({ ...prev, N_ENG: newEngNum }));
        }
    }, [formData.ANNEE, initialData, engagements, opId]);

    const pieceNatureOptions = useMemo(() => [
        'مقرر', 'قرار', 'صفقة', 'إتفاقية', 'ملحق', 'فاتورة', 'سند الطلب'
    ], []);

    const availablePieces = useMemo(() => {
        const engagedPieceTexts = engagements
            .filter(eng => eng.ID_OP === opId && eng.ID_ENG !== initialData?.ID_ENG)
            .map(eng => eng.PIECE);


        let filteredPieces = pieces.filter(p => p.ID_OP === opId && p.PIECE);

        if (selectedPieceNature) {
            filteredPieces = filteredPieces.filter(p => p.NAT_PIECE === selectedPieceNature);
        }

        filteredPieces = filteredPieces.filter(p => !engagedPieceTexts.includes(p.PIECE!));
        
        return filteredPieces;
    }, [opId, selectedPieceNature, initialData, pieces, engagements]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };
    
    const handleDateBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (value) {
            setFormData(prev => ({ ...prev, [name]: smartFormatDate(value) }));
        }
    };

    const handlePieceNatureChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newNature = e.target.value;
        setSelectedPieceNature(newNature);
        setOriginalPiece(null);
        setFormData(prev => ({
            ...prev,
            PIECE: '',
            OB_ENG: '',
        }));
    };

    const handlePieceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedPieceText = e.target.value;
        const selectedPiece = availablePieces.find(p => p.PIECE === selectedPieceText);
        
        if (selectedPiece && selectedPiece.ID_PIECE_INIT) {
            const foundOriginalPiece = pieces.find(p => p.ID_PIECE === selectedPiece.ID_PIECE_INIT);
            setOriginalPiece(foundOriginalPiece || null);
        } else {
            setOriginalPiece(null);
        }

        setFormData(prev => ({
            ...prev,
            PIECE: selectedPieceText,
            OB_ENG: selectedPieceText, 
            M_ENG: selectedPiece ? (selectedPiece.M_PIECE || 0) : 0,
        }));

        setTimeout(() => {
            if (subjectRef.current) {
                subjectRef.current.focus();
                const len = subjectRef.current.value.length;
                subjectRef.current.selectionStart = len;
                subjectRef.current.selectionEnd = len;
            }
        }, 0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="N_ENG" className={formLabelClass}>رقم الالتزام</label>
                    <input type="text" id="N_ENG" name="N_ENG" value={formData.N_ENG} onChange={handleChange} className={formInputClass} required />
                </div>
                <div>
                    <label htmlFor="ANNEE" className={formLabelClass}>السنة</label>
                    <input type="text" id="ANNEE" name="ANNEE" value={formData.ANNEE} onChange={handleChange} className={formInputClass} required />
                </div>
            </div>

            <div>
                <label htmlFor="NAT_ENG" className={formLabelClass}>طبيعة الالتزام</label>
                <select id="NAT_ENG" name="NAT_ENG" value={formData.NAT_ENG} onChange={handleChange} className={formInputClass}>
                    <option value="إلتزام">إلتزام</option>
                    <option value="تغطية مالية">تغطية مالية</option>
                    <option value="تفريد">تفريد</option>
                </select>
            </div>
            
            <div>
                 <label htmlFor="NAT_PIECE" className={formLabelClass}>طبيعة الوثيقة</label>
                 <select 
                     id="NAT_PIECE" 
                     name="NAT_PIECE" 
                     value={selectedPieceNature} 
                     onChange={handlePieceNatureChange} 
                     className={formInputClass}
                 >
                     <option value="">-- الكل --</option>
                     {pieceNatureOptions.map(nature => (
                         <option key={nature} value={nature}>
                             {nature}
                         </option>
                     ))}
                 </select>
             </div>
            
            <div>
                <label htmlFor="PIECE" className={formLabelClass}>الوثيقة</label>
                <select 
                    id="PIECE" 
                    name="PIECE" 
                    value={formData.PIECE} 
                    onChange={handlePieceChange} 
                    className={formInputClass}
                >
                    <option value="">-- اختر وثيقة --</option>
                    {availablePieces.map(piece => (
                        <option key={piece.ID_PIECE} value={piece.PIECE!}>
                            {piece.PIECE}
                        </option>
                    ))}
                </select>
            </div>

            {originalPiece && (
                <div className="p-3 bg-slate-50 rounded-md border text-sm space-y-1">
                    <p className="font-semibold">معلومات الوثيقة الأصلية:</p>
                    <p className="text-blue-700"><span className="font-semibold text-slate-700">الوثيقة:</span> {originalPiece.PIECE}</p>
                    <p><span className="font-semibold">المستفيد:</span> {originalPiece.BEN}</p>
                    <p><span className="font-semibold">المبلغ الأصلي:</span> {formatCurrency(originalPiece.M_PIECE)}</p>
                </div>
            )}

            <div>
                <label htmlFor="OB_ENG" className={formLabelClass}>موضوع الالتزام</label>
                <textarea 
                    id="OB_ENG" 
                    name="OB_ENG" 
                    value={formData.OB_ENG} 
                    onChange={handleChange} 
                    rows={2} 
                    className={formInputClass} 
                    required 
                    ref={subjectRef}
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="M_ENG" className={formLabelClass}>مبلغ الالتزام</label>
                    <input type="number" step="0.01" id="M_ENG" name="M_ENG" value={formData.M_ENG ?? ''} onChange={handleNumberChange} className={formInputClass} required />
                </div>
                 <div>
                    <label htmlFor="DATE_ENG" className={formLabelClass}>تاريخ الالتزام</label>
                    <input type="text" id="DATE_ENG" name="DATE_ENG" value={formData.DATE_ENG} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">تأشيرة المراقب الميزانياتي</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="N_VISA_CB" className={formLabelClass}>رقم التأشيرة</label>
                        <input type="text" id="N_VISA_CB" name="N_VISA_CB" value={formData.N_VISA_CB} onChange={handleChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="DATE_VISA_CB" className={formLabelClass}>تاريخ التأشيرة</label>
                        <input type="text" id="DATE_VISA_CB" name="DATE_VISA_CB" value={formData.DATE_VISA_CB} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">حفظ</button>
            </div>
        </form>
    );
};

// --- Payment Form Component ---
interface PaymentFormProps {
    onSave: (data: any) => void;
    onClose: () => void;
    initialData?: Pai | null;
    opId: number;
    payments: Pai[];
    pieces: Piece[];
    engagements: Eng[];
    lotPieces: LotPiece[];
    operation: Op | undefined;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSave, onClose, initialData = null, opId, payments, pieces, engagements, lotPieces, operation }) => {
    const [formData, setFormData] = useState({
        ID_ENG: initialData?.ID_ENG || '',
        N_FPAI: initialData?.N_FPAI || '',
        ANNEE: initialData?.ANNEE || new Date().getFullYear().toString(),
        DATE_PAI: initialData?.DATE_PAI || '',
        PIECE: initialData?.PIECE || '',
        M_PAI: initialData?.M_PAI || 0,
        MOD_PAI: initialData?.MOD_PAI || 'بنكي',
        N_MANDAT: initialData?.N_MANDAT || '',
        DATE_MANDAT: initialData?.DATE_MANDAT || '',
        DATE_ADMIS: initialData?.DATE_ADMIS || '',
        TV_CUMULE: initialData?.TV_CUMULE || 0,
        AN_SOLDE: initialData?.AN_SOLDE || 0,
        R_G: initialData?.R_G || 0,
        PENALITE: initialData?.PENALITE || 0,
        T_PERCU: initialData?.T_PERCU || 0,
        REM_AV_F: initialData?.REM_AV_F || 0,
        REM_AV_AP: initialData?.REM_AV_AP || 0,
        AV_F: initialData?.AV_F || 0,
        AV_AP: initialData?.AV_AP || 0,
    });
    const [selectedPieceId, setSelectedPieceId] = useState<number | string>('');
    const [showCreditWarning, setShowCreditWarning] = useState(false);
    
    const totalPreviousPaymentsForNew = useMemo(() => {
        if (initialData || !formData.ID_ENG) {
            return null;
        }

        const engagement = engagements.find(e => e.ID_ENG === Number(formData.ID_ENG));
        if (!engagement || !engagement.PIECE) return 0;

        const engagementPiece = pieces.find(p => p.PIECE === engagement.PIECE);
        if (!engagementPiece) return 0;
        
        let rootPiece = engagementPiece;
        if (engagementPiece.ID_PIECE_INIT) {
            const foundRoot = pieces.find(p => p.ID_PIECE === engagementPiece.ID_PIECE_INIT);
            if (foundRoot) rootPiece = foundRoot;
        }
        
        if (!rootPiece) return 0;

        const amendments = pieces.filter(p => p.ID_PIECE_INIT === rootPiece.ID_PIECE && p.NAT_PIECE === 'ملحق');
        const contractPieces = [rootPiece, ...amendments];
        const contractPieceStrings = contractPieces.map(p => p.PIECE).filter(Boolean) as string[];

        const contractEngagements = engagements.filter(eng => eng.PIECE && contractPieceStrings.includes(eng.PIECE));
        const contractEngagementIds = new Set(contractEngagements.map(eng => eng.ID_ENG));

        const allContractPayments = payments.filter(pay => pay.ID_ENG && contractEngagementIds.has(pay.ID_ENG));
        
        const total = allContractPayments.reduce((sum, p) => sum + (p.M_PAI || 0), 0);
        return total;
    }, [initialData, formData.ID_ENG, engagements, pieces, payments]);

    useEffect(() => {
        if (!initialData && totalPreviousPaymentsForNew !== null) {
            setFormData(prev => ({
                ...prev,
                AN_SOLDE: totalPreviousPaymentsForNew,
            }));
        }
    }, [initialData, totalPreviousPaymentsForNew]);

    useEffect(() => {
        if (!initialData && formData.ANNEE) {
            const paymentsForYear = payments.filter(p => p.ANNEE === formData.ANNEE && p.ID_OP === opId);
            const maxPaiNum = paymentsForYear.reduce((max, p) => {
                const num = parseInt(p.N_FPAI || '0', 10);
                return num > max ? num : max;
            }, 0);
            const newPaiNum = (maxPaiNum + 1).toString().padStart(2, '0');
            setFormData(prev => ({ ...prev, N_FPAI: newPaiNum }));
        }
    }, [formData.ANNEE, initialData, payments, opId]);

    const paidPieceIds = useMemo(() => {
        return payments
            .filter(p => p.ID_OP === opId && p.ID_PAI !== initialData?.ID_PAI)
            .map(p => {
                const piece = pieces.find(pc => pc.PIECE === p.PIECE);
                return piece ? piece.ID_PIECE : -1;
            });
    }, [opId, initialData, payments, pieces]);

    const availablePieces = useMemo(() => {
        const pieceTypes = ['فاتورة', 'وضعية الأشغال', 'قرار'];
        return pieces.filter(p => 
            p.ID_OP === opId && 
            p.NAT_PIECE && 
            pieceTypes.includes(p.NAT_PIECE) &&
            (
                !paidPieceIds.includes(p.ID_PIECE) || 
                (initialData && p.PIECE === initialData.PIECE)
            )
        );
    }, [opId, paidPieceIds, initialData, pieces]);
    
    const selectedPiece = useMemo(() => {
        if (!selectedPieceId) return null;
        return pieces.find(p => p.ID_PIECE === Number(selectedPieceId));
    }, [selectedPieceId, pieces]);

    const filteredEngagements = useMemo(() => {
        if (!selectedPiece) {
            return [];
        }

        const opEngagements = engagements.filter(e => e.ID_OP === opId);
        
        if (selectedPiece.NAT_PIECE === 'وضعية الأشغال') {
             return opEngagements.filter(e => e.PIECE === selectedPiece.PIECE_INIT);
        } else {
             return opEngagements.filter(e => e.PIECE === selectedPiece.PIECE);
        }
    }, [opId, selectedPiece, engagements]);

    const selectedEngagement = useMemo(() => {
        return engagements.find(e => e.ID_ENG === Number(formData.ID_ENG));
    }, [formData.ID_ENG, engagements]);

    const relatedLotPiece = useMemo(() => {
        if (!selectedEngagement) return null;
        const engagementPiece = pieces.find(p => p.PIECE === selectedEngagement.PIECE);
        if (!engagementPiece) return null;
        return lotPieces.find(lp => lp.ID_PIECE === engagementPiece.ID_PIECE);
    }, [selectedEngagement, pieces, lotPieces]);

    const contractTotalAmount = useMemo(() => {
        if (!selectedEngagement) return null;

        const engagementPiece = pieces.find(p => p.PIECE === selectedEngagement.PIECE);
        if (!engagementPiece) return null;

        let rootPiece: Piece | undefined;
        if (engagementPiece.NAT_PIECE === 'ملحق' && engagementPiece.ID_PIECE_INIT) {
            rootPiece = pieces.find(p => p.ID_PIECE === engagementPiece.ID_PIECE_INIT);
        } else if (engagementPiece.NAT_PIECE === 'صفقة' || engagementPiece.NAT_PIECE === 'إتفاقية') {
            rootPiece = engagementPiece;
        }

        if (!rootPiece) return null;

        let totalAmount = rootPiece.M_PIECE || 0;

        const amendments = pieces.filter(p => p.ID_PIECE_INIT === rootPiece.ID_PIECE && p.NAT_PIECE === 'ملحق');
        
        for (const amendment of amendments) {
            totalAmount += amendment.M_PIECE || 0;
        }

        return totalAmount;
    }, [selectedEngagement, pieces]);

    useEffect(() => {
        if (initialData?.PIECE) {
            const relatedPiece = availablePieces.find(p => p.PIECE === initialData.PIECE);
            if (relatedPiece) {
                setSelectedPieceId(relatedPiece.ID_PIECE);
            }
        }
    }, [initialData, availablePieces]);

    useEffect(() => {
        if (!operation || formData.M_PAI === null) {
            setShowCreditWarning(false);
            return;
        }

        const totalPaidForOp = payments
            .filter(p => p.ID_OP === opId && p.ID_PAI !== initialData?.ID_PAI)
            .reduce((sum, p) => sum + (p.M_PAI || 0), 0);

        const remainingCredit = (operation.CP_FIN || 0) - totalPaidForOp;

        if (formData.M_PAI > remainingCredit) {
            setShowCreditWarning(true);
        } else {
            setShowCreditWarning(false);
        }
    }, [formData.M_PAI, opId, operation, initialData, payments]);
    
    useEffect(() => {
        if (selectedPieceId && filteredEngagements.length === 1) {
            const singleEngagement = filteredEngagements[0];
            const piece = pieces.find(p => p.ID_PIECE === Number(selectedPieceId));
            
            setFormData(prev => ({
                ...prev,
                ID_ENG: singleEngagement.ID_ENG,
                M_PAI: piece?.M_PIECE ?? 0,
            }));
        }
    }, [selectedPieceId, filteredEngagements, pieces]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };

    const handleDateBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (value) {
            setFormData(prev => ({ ...prev, [name]: smartFormatDate(value) }));
        }
    };

    const handlePieceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newPieceId = e.target.value;
        setSelectedPieceId(newPieceId);
        const piece = pieces.find(p => p.ID_PIECE === Number(newPieceId));
        setFormData(prev => ({ 
            ...prev, 
            ID_ENG: '', 
            PIECE: piece ? piece.PIECE || '' : '',
            M_PAI: piece?.M_PIECE ?? 0
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, ID_OP: opId });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="N_FPAI" className={formLabelClass}>رقم الدفع</label>
                    <input type="text" id="N_FPAI" name="N_FPAI" value={formData.N_FPAI} onChange={handleChange} className={formInputClass} required />
                </div>
                <div>
                    <label htmlFor="ANNEE" className={formLabelClass}>السنة</label>
                    <input type="text" id="ANNEE" name="ANNEE" value={formData.ANNEE} onChange={handleChange} className={formInputClass} required />
                </div>
            </div>

            <div>
                <label htmlFor="payment_piece" className={formLabelClass}>الوثيقة</label>
                <select 
                    id="payment_piece" 
                    name="payment_piece" 
                    value={selectedPieceId} 
                    onChange={handlePieceChange} 
                    className={formInputClass} 
                    required
                >
                    <option value="">-- اختر وثيقة --</option>
                    {availablePieces.map(piece => (
                        <option key={piece.ID_PIECE} value={piece.ID_PIECE}>
                            {piece.PIECE}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="ID_ENG" className={formLabelClass}>الالتزام المتعلق</label>
                <select id="ID_ENG" name="ID_ENG" value={formData.ID_ENG} onChange={handleChange} className={formInputClass} required disabled={!selectedPieceId}>
                    <option value="">-- اختر التزام --</option>
                    {filteredEngagements.map(eng => (
                        <option key={eng.ID_ENG} value={eng.ID_ENG}>
                            {`${eng.ANNEE}/${eng.N_ENG} - ${eng.OB_ENG?.substring(0, 50)}...`}
                        </option>
                    ))}
                </select>
            </div>

            {selectedEngagement && (
                <div className="p-3 bg-slate-50 rounded-md border text-sm space-y-1">
                    <p><span className="font-semibold">الوثيقة الأصلية للالتزام:</span> {selectedEngagement.PIECE}</p>
                    {relatedLotPiece && (
                        <p className="text-blue-700"><span className="font-semibold">الحصة المرتبطة:</span> {`${relatedLotPiece.N_LOT} - ${relatedLotPiece.INT_LOT}`}</p>
                    )}
                    <p><span className="font-semibold">مبلغ الالتزام:</span> {formatCurrency(selectedEngagement.M_ENG)}</p>
                    {contractTotalAmount !== null && (
                        <p className="text-indigo-700"><span className="font-semibold">المبلغ النهائي للصفقة (صفقة + המلاحق):</span> {formatCurrency(contractTotalAmount)}</p>
                    )}
                </div>
            )}
            
            <div>
                <label htmlFor="PIECE" className={formLabelClass}>وثيقة الدفع (وضعية أشغال، فاتورة...)</label>
                <textarea id="PIECE" name="PIECE" value={formData.PIECE} onChange={handleChange} rows={2} className={formInputClass} required />
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="M_PAI" className={formLabelClass}>مبلغ الدفع</label>
                    <input type="number" step="0.01" id="M_PAI" name="M_PAI" value={formData.M_PAI ?? ''} onChange={handleNumberChange} className={formInputClass} required />
                </div>
                 <div>
                    <label htmlFor="DATE_PAI" className={formLabelClass}>تاريخ الدفع</label>
                    <input type="text" id="DATE_PAI" name="DATE_PAI" value={formData.DATE_PAI} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="TV_CUMULE" className={formLabelClass}>الأشغال المنتهية</label>
                    <input type="number" step="0.01" id="TV_CUMULE" name="TV_CUMULE" value={formData.TV_CUMULE ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="AN_SOLDE" className={formLabelClass}>مجموع الدفوعات السابقة</label>
                    <input 
                        type="number" 
                        step="0.01" 
                        id="AN_SOLDE" 
                        name="AN_SOLDE" 
                        value={formData.AN_SOLDE ?? ''} 
                        onChange={handleNumberChange} 
                        className={formInputClass} 
                        disabled={!initialData}
                    />
                </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">تسبيقات</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="AV_F" className={formLabelClass}>تسبيق الجزاف</label>
                        <input type="number" step="0.01" id="AV_F" name="AV_F" value={formData.AV_F ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="AV_AP" className={formLabelClass}>تسبيق على التموين</label>
                        <input type="number" step="0.01" id="AV_AP" name="AV_AP" value={formData.AV_AP ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">اقتطاعات</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="R_G" className={formLabelClass}>اقتطاع الضمان</label>
                        <input type="number" step="0.01" id="R_G" name="R_G" value={formData.R_G ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="T_PERCU" className={formLabelClass}>الدفع بالزيادة</label>
                        <input type="number" step="0.01" id="T_PERCU" name="T_PERCU" value={formData.T_PERCU ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="PENALITE" className={formLabelClass}>عقوبة التأخير</label>
                        <input type="number" step="0.01" id="PENALITE" name="PENALITE" value={formData.PENALITE ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">تسديد التسبيقات</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="REM_AV_F" className={formLabelClass}>تسبيق الجزاف</label>
                        <input type="number" step="0.01" id="REM_AV_F" name="REM_AV_F" value={formData.REM_AV_F ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="REM_AV_AP" className={formLabelClass}>تسبيق على التموين</label>
                        <input type="number" step="0.01" id="REM_AV_AP" name="REM_AV_AP" value={formData.REM_AV_AP ?? ''} onChange={handleNumberChange} className={formInputClass} />
                    </div>
                </div>
            </div>

            {showCreditWarning && (
                <div className="p-3 my-2 bg-red-100 border border-red-400 text-red-700 rounded-md text-center">
                    <p className="font-bold">حذاري نقص اعتماد الدفع</p>
                </div>
            )}

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">معلومات الخزينة</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="N_MANDAT" className={formLabelClass}>رقم الحوالة</label>
                        <input type="text" id="N_MANDAT" name="N_MANDAT" value={formData.N_MANDAT} onChange={handleChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="DATE_MANDAT" className={formLabelClass}>تاريخ الحوالة</label>
                        <input type="text" id="DATE_MANDAT" name="DATE_MANDAT" value={formData.DATE_MANDAT} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                    </div>
                    <div>
                        <label htmlFor="DATE_ADMIS" className={formLabelClass}>تاريخ القبول</label>
                        <input type="text" id="DATE_ADMIS" name="DATE_ADMIS" value={formData.DATE_ADMIS} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">حفظ</button>
            </div>
        </form>
    );
};

// --- Piece Form Component ---
interface PieceFormProps {
    onSave: (data: Partial<Piece>) => void;
    onClose: () => void;
    initialData?: Partial<Piece> | null;
    operations: Op[];
    pieces: Piece[];
    beneficiaries: Ben[];
}

const PieceForm: React.FC<PieceFormProps> = ({ onSave, onClose, initialData = null, operations, pieces, beneficiaries }) => {
    const [formData, setFormData] = useState({
        ID_OP: initialData?.ID_OP || '',
        NAT_PIECE: initialData?.NAT_PIECE || '',
        ID_PIECE_INIT: initialData?.ID_PIECE_INIT || '',
        PIECE: initialData?.PIECE || '',
        BEN: initialData?.BEN || '',
        M_PIECE: initialData?.M_PIECE || 0,
        C_SCAT: initialData?.C_SCAT || '',
        INT_RUBR: initialData?.INT_RUBR || '',
        VISA_CM: initialData?.VISA_CM || '',
        DATE_VISA_CM: initialData?.DATE_VISA_CM || '',
    });

    const pieceNatureOptions = ['صفقة', 'فاتورة', 'وضعية الأشغال', 'مقرر', 'قرار', 'إتفاقية', 'ملحق', 'سند الطلب'];
    
    const initialPieceOptions = useMemo(() => {
        if (!formData.ID_OP || (formData.NAT_PIECE !== 'وضعية الأشغال' && formData.NAT_PIECE !== 'ملحق')) {
            return [];
        }
        const validInitialTypes = ['صفقة', 'إتفاقية'];
        return pieces.filter(p => 
            p.ID_OP === Number(formData.ID_OP) && 
            p.NAT_PIECE && 
            validInitialTypes.includes(p.NAT_PIECE)
        );
    }, [formData.ID_OP, formData.NAT_PIECE, pieces]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };
    
    const handleDateBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (value) {
            setFormData(prev => ({ ...prev, [name]: smartFormatDate(value) }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const pieceInitData = pieces.find(p => p.ID_PIECE === Number(formData.ID_PIECE_INIT));
        onSave({
            ...formData,
            ID_OP: formData.ID_OP ? Number(formData.ID_OP) : null,
            ID_PIECE_INIT: formData.ID_PIECE_INIT ? Number(formData.ID_PIECE_INIT) : null,
            PIECE_INIT: pieceInitData?.PIECE || null
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="ID_OP" className={formLabelClass}>العملية</label>
                <select id="ID_OP" name="ID_OP" value={formData.ID_OP} onChange={handleChange} className={formInputClass} required>
                    <option value="">-- اختر عملية --</option>
                    {operations.map(op => (
                        <option key={op.ID_OP} value={op.ID_OP}>{op.N_OP}</option>
                    ))}
                </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="NAT_PIECE" className={formLabelClass}>طبيعة الوثيقة</label>
                    <select id="NAT_PIECE" name="NAT_PIECE" value={formData.NAT_PIECE} onChange={handleChange} className={formInputClass} required>
                        <option value="">-- اختر طبيعة --</option>
                        {pieceNatureOptions.map(nature => (
                            <option key={nature} value={nature}>{nature}</option>
                        ))}
                    </select>
                </div>
                {(formData.NAT_PIECE === 'وضعية الأشغال' || formData.NAT_PIECE === 'ملحق') && (
                    <div>
                        <label htmlFor="ID_PIECE_INIT" className={formLabelClass}>الوثيقة الأصلية</label>
                        <select id="ID_PIECE_INIT" name="ID_PIECE_INIT" value={formData.ID_PIECE_INIT} onChange={handleChange} className={formInputClass} required disabled={initialPieceOptions.length === 0}>
                            <option value="">-- اختر وثيقة أصلية --</option>
                            {initialPieceOptions.map(p => (
                                <option key={p.ID_PIECE} value={p.ID_PIECE}>{p.PIECE}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div>
                <label htmlFor="PIECE" className={formLabelClass}>الوثيقة (رقم، تاريخ، ...)</label>
                <input type="text" id="PIECE" name="PIECE" value={formData.PIECE} onChange={handleChange} className={formInputClass} required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="BEN" className={formLabelClass}>المستفيد</label>
                    <select id="BEN" name="BEN" value={formData.BEN} onChange={handleChange} className={formInputClass}>
                        <option value="">-- اختر مستفيد --</option>
                        {beneficiaries.map(ben => (
                            <option key={ben.ID_BEN} value={ben.BEN!}>{ben.BEN}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="M_PIECE" className={formLabelClass}>مبلغ الوثيقة</label>
                    <input type="number" step="0.01" id="M_PIECE" name="M_PIECE" value={formData.M_PIECE ?? ''} onChange={handleNumberChange} className={formInputClass} required />
                </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">تأشيرة المراقب المالي</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="VISA_CM" className={formLabelClass}>رقم التأشيرة</label>
                        <input type="text" id="VISA_CM" name="VISA_CM" value={formData.VISA_CM} onChange={handleChange} className={formInputClass} />
                    </div>
                    <div>
                        <label htmlFor="DATE_VISA_CM" className={formLabelClass}>تاريخ التأشيرة</label>
                        <input type="text" id="DATE_VISA_CM" name="DATE_VISA_CM" value={formData.DATE_VISA_CM} onChange={handleChange} onBlur={handleDateBlur} className={formInputClass} placeholder="DD/MM/YYYY" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- LotPiece Form Component ---
interface LotPieceFormProps {
    onSave: (data: Partial<LotPiece>) => void;
    onClose: () => void;
    piece: Piece;
    lots: Lot[];
    allLotPieces: LotPiece[];
    initialData?: LotPiece | null;
}
const LotPieceForm: React.FC<LotPieceFormProps> = ({ onSave, onClose, piece, lots, allLotPieces, initialData = null }) => {
    const [selectedLotId, setSelectedLotId] = useState<string>('');

    const availableLots = useMemo(() => {
        // Get all lot numbers that are already linked to ANY piece, except for the one being edited.
        const linkedLotNumbers = new Set(
            allLotPieces
                .filter(lp => lp.ID_LOT_PIECE !== initialData?.ID_LOT_PIECE)
                .map(lp => lp.N_LOT)
        );

        // Get all lots for the current operation.
        const opLots = lots.filter(l => l.ID_OP === piece.ID_OP);

        // Filter the lots from this operation.
        const unlinkedOpLots = opLots.filter(lot => {
            if (!lot.N_LOT) return false;
            // The lot is available if it's not in the linked set.
            return !linkedLotNumbers.has(lot.N_LOT);
        });

        // If editing, add the current lot back to the list so it can be selected.
        if (initialData) {
            const currentLot = lots.find(l => l.N_LOT === initialData.N_LOT && l.ID_OP === piece.ID_OP);
            if (currentLot && !unlinkedOpLots.some(l => l.ID_LOT === currentLot.ID_LOT)) {
                return [...unlinkedOpLots, currentLot].sort((a, b) => (a.N_LOT || '').localeCompare(b.N_LOT || ''));
            }
        }
        
        return unlinkedOpLots;
    }, [lots, piece.ID_OP, allLotPieces, initialData]);

    useEffect(() => {
        if (initialData) {
            const initialLot = lots.find(l => l.N_LOT === initialData.N_LOT && l.ID_OP === piece.ID_OP);
            if (initialLot) {
                setSelectedLotId(initialLot.ID_LOT.toString());
            }
        }
    }, [initialData, lots, piece.ID_OP]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedLot = lots.find(l => l.ID_LOT === Number(selectedLotId));
        if (!selectedLot) return;
        onSave({
            ID_PIECE: piece.ID_PIECE,
            N_LOT: selectedLot.N_LOT,
            INT_LOT: selectedLot.INT_LOT,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className={formLabelClass}>الوثيقة</label>
                <p className="p-2 bg-slate-100 rounded-md">{piece.PIECE}</p>
            </div>
            <div>
                <label htmlFor="ID_LOT" className={formLabelClass}>اختر الحصة للربط</label>
                <select 
                    id="ID_LOT" 
                    value={selectedLotId} 
                    onChange={(e) => setSelectedLotId(e.target.value)} 
                    className={formInputClass}
                    required
                >
                    <option value="">-- اختر حصة --</option>
                    {availableLots.map(lot => (
                        <option key={lot.ID_LOT} value={lot.ID_LOT}>
                            {lot.N_LOT} - {lot.INT_LOT}
                        </option>
                    ))}
                </select>
            </div>
             <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- Category Form ---
interface CategoryFormProps {
    onSave: (data: Partial<Cat>) => void;
    onClose: () => void;
    initialData?: Cat | null;
}
const CategoryForm: React.FC<CategoryFormProps> = ({ onSave, onClose, initialData = null }) => {
    const [formData, setFormData] = useState({
        C_CAT: initialData?.C_CAT || '',
        INT_CAT: initialData?.INT_CAT || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="C_CAT" className={formLabelClass}>رمز الصنف</label>
                <input type="text" id="C_CAT" name="C_CAT" value={formData.C_CAT!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div>
                <label htmlFor="INT_CAT" className={formLabelClass}>عنوان الصنف</label>
                <input type="text" id="INT_CAT" name="INT_CAT" value={formData.INT_CAT!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- SubCategory Form ---
interface SubCategoryFormProps {
    onSave: (data: Partial<Scat>) => void;
    onClose: () => void;
    initialData?: Partial<Scat> | null;
    categories: Cat[];
}
const SubCategoryForm: React.FC<SubCategoryFormProps> = ({ onSave, onClose, initialData = null, categories }) => {
    const [formData, setFormData] = useState({
        C_CAT: initialData?.C_CAT || '',
        C_SCAT: initialData?.C_SCAT || '',
        INT_SCAT: initialData?.INT_SCAT || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="C_CAT_for_scat" className={formLabelClass}>الصنف</label>
                <select id="C_CAT_for_scat" name="C_CAT" value={formData.C_CAT!} onChange={handleChange} className={formInputClass} required>
                    <option value="">-- اختر صنف --</option>
                    {categories.map(c => (
                        <option key={c.ID_CAT} value={c.C_CAT!}>
                            {c.C_CAT} - {c.INT_CAT}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="C_SCAT" className={formLabelClass}>رمز الصنف الفرعي</label>
                <input type="text" id="C_SCAT" name="C_SCAT" value={formData.C_SCAT!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div>
                <label htmlFor="INT_SCAT" className={formLabelClass}>عنوان الصنف الفرعي</label>
                <input type="text" id="INT_SCAT" name="INT_SCAT" value={formData.INT_SCAT!} onChange={handleChange} className={formInputClass} required />
            </div>
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

// --- Directorate (Portfolio) Form ---
interface DirectorateFormProps {
    onSave: (data: Partial<Por>) => void;
    onClose: () => void;
    initialData?: Por | null;
}
const DirectorateForm: React.FC<DirectorateFormProps> = ({ onSave, onClose, initialData = null }) => {
    const [formData, setFormData] = useState({
        POR: initialData?.POR || '',
        INT_PORT: initialData?.INT_PORT || '',
        DIR: initialData?.DIR || '',
        ORD: initialData?.ORD || '',
        ACTION: initialData?.ACTION || '',
        INT_ACTION: initialData?.INT_ACTION || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="POR" className={formLabelClass}>رمز محفظة البرنامج</label>
                    <input type="text" id="POR" name="POR" value={formData.POR!} onChange={handleChange} className={formInputClass} required />
                </div>
                <div>
                    <label htmlFor="DIR" className={formLabelClass}>المديرية</label>
                    <input type="text" id="DIR" name="DIR" value={formData.DIR!} onChange={handleChange} className={formInputClass} required />
                </div>
            </div>
            <div>
                <label htmlFor="INT_PORT" className={formLabelClass}>عنوان المحفظة</label>
                <input type="text" id="INT_PORT" name="INT_PORT" value={formData.INT_PORT!} onChange={handleChange} className={formInputClass} required />
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
                <div>
                    <label htmlFor="ORD" className={formLabelClass}>رمز آمر بالصرف</label>
                    <input type="text" id="ORD" name="ORD" value={formData.ORD!} onChange={handleChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="ACTION" className={formLabelClass}>رمز النشاط</label>
                    <input type="text" id="ACTION" name="ACTION" value={formData.ACTION!} onChange={handleChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="INT_ACTION" className={formLabelClass}>عنوان النشاط</label>
                    <input type="text" id="INT_ACTION" name="INT_ACTION" value={formData.INT_ACTION!} onChange={handleChange} className={formInputClass} />
                </div>
            </div>
            
            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
            </div>
        </form>
    );
};

const PlaceholderForm: React.FC<{ entityName: string; onSave: (data: any) => void; onClose: () => void }> = ({ entityName, onSave, onClose }) => (
     <div>
        <p className="text-slate-600">هذا نموذج لإضافة أو تعديل "{entityName}". سيتم هنا عرض حقول الإدخال المناسبة.</p>
        <div className="flex justify-end space-x-4 mt-8 space-x-reverse">
            <button onClick={onClose} className="px-5 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300">إلغاء</button>
            <button onClick={() => onSave({})} className="px-5 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">حفظ</button>
        </div>
    </div>
);

// --- Operation Form Component ---
interface OperationFormProps {
    onSave: (data: Partial<Op>) => void;
    onClose: () => void;
    initialData?: Op | null;
}

const OperationForm: React.FC<OperationFormProps> = ({ onSave, onClose, initialData = null }) => {
    const [formData, setFormData] = useState({
        INT_OP: initialData?.INT_OP || '',
        N_OPA: initialData?.N_OPA || '',
        ANNEE: initialData?.ANNEE?.slice(-2) || new Date().getFullYear().toString().slice(-2),
        AE_INT: initialData?.AE_INT || 0,
        AE_FIN: initialData?.AE_FIN || 0,
        CP_INT: initialData?.CP_INT || 0,
        CP_FIN: initialData?.CP_FIN || 0,
        TP: initialData?.TP || 'N',
        NF: initialData?.NF || '1',
        POR: initialData?.POR || '',
        PROG: initialData?.PROG || '',
        SPROG: initialData?.SPROG || '',
        ACTION: initialData?.ACTION || '',
        SACTION: initialData?.SACTION || '',
        ET: initialData?.ET || '',
        ND: initialData?.ND || '',
        C_CAT: initialData?.C_CAT || '31000',
        N_OP: initialData?.N_OP || '',
        isClosed: initialData?.isClosed || false,
    });

    const codingFieldsConfig = useMemo(() => [
        { key: 'TP', label: 'TP', maxLength: 1 },
        { key: 'NF', label: 'NF', maxLength: 1 },
        { key: 'POR', label: 'POR', maxLength: 3 },
        { key: 'PROG', label: 'PROG', maxLength: 3 },
        { key: 'SPROG', label: 'SPROG', maxLength: 2 },
        { key: 'ACTION', label: 'ACTION', maxLength: 4 },
        { key: 'SACTION', label: 'SACTION', maxLength: 3 },
        { key: 'ET', label: 'ET', maxLength: 3 },
        { key: 'ANNEE', label: 'ANNEE', maxLength: 2 },
        { key: 'ND', label: 'ND', maxLength: 3 },
    ], []);

    const codingInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const intOpRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (!initialData) {
            codingInputRefs.current['POR']?.focus();
        }
    }, [initialData]);

    useEffect(() => {
        const parts = [
            formData.TP, formData.NF, formData.POR, formData.PROG, formData.SPROG, 
            formData.ACTION, formData.SACTION, formData.ET, formData.ANNEE, formData.ND
        ];
        const newNOP = parts.join('.');
        setFormData(prev => ({ ...prev, N_OP: newNOP }));
    }, [
        formData.TP, formData.NF, formData.POR, formData.PROG, 
        formData.SPROG, formData.ACTION, formData.SACTION, 
        formData.ET, formData.ANNEE, formData.ND
    ]);

    const handleCodingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const config = codingFieldsConfig.find(f => f.key === name);

        if (config) {
            const truncatedValue = value.slice(0, config.maxLength);
            setFormData(prev => ({ ...prev, [name]: truncatedValue }));

            if (truncatedValue.length === config.maxLength) {
                const currentIndex = codingFieldsConfig.findIndex(f => f.key === name);
                if (currentIndex > -1 && currentIndex < codingFieldsConfig.length - 1) {
                    const nextFieldKey = codingFieldsConfig[currentIndex + 1].key;
                    codingInputRefs.current[nextFieldKey]?.focus();
                } else if (currentIndex === codingFieldsConfig.length - 1) {
                    intOpRef.current?.focus();
                }
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold mb-3 text-slate-700">ترميز العملية</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {codingFieldsConfig.map(({ key, label, maxLength }) => (
                         <div key={key}>
                            <label htmlFor={key} className={formLabelClass}>{label}</label>
                            <input 
                                type="text" 
                                id={key} 
                                name={key} 
                                value={formData[key as keyof typeof formData] as string} 
                                onChange={handleCodingChange} 
                                maxLength={maxLength}
                                ref={(el) => { codingInputRefs.current[key] = el; }}
                                className={formInputClass} />
                        </div>
                    ))}
                </div>
                 <div className="mt-4">
                    <label className={formLabelClass}>رقم العملية الكامل (يتم تجميعه تلقائياً)</label>
                    <p className="p-2 bg-slate-200 rounded-md text-slate-800 font-mono text-left select-all" dir="ltr">{formData.N_OP}</p>
                </div>
            </div>

            <div>
                <label htmlFor="INT_OP" className={formLabelClass}>موضوع العملية</label>
                <textarea id="INT_OP" name="INT_OP" value={formData.INT_OP} onChange={handleChange} rows={3} className={formInputClass} required ref={intOpRef} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="N_OPA" className={formLabelClass}>رقم العملية القديم (إن وجد)</label>
                    <input type="text" id="N_OPA" name="N_OPA" value={formData.N_OPA} onChange={handleChange} className={formInputClass} />
                </div>
                 <div>
                    <label htmlFor="C_CAT" className={formLabelClass}>الصنف</label>
                     <select id="C_CAT" name="C_CAT" value={formData.C_CAT} onChange={handleChange} className={formInputClass}>
                       {mockData.categories.map(cat => <option key={cat.ID_CAT} value={cat.C_CAT!}>{cat.INT_CAT}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="AE_INT" className={formLabelClass}>رخصة الالتزام الأولية</label>
                    <input type="number" step="0.01" id="AE_INT" name="AE_INT" value={formData.AE_INT ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="AE_FIN" className={formLabelClass}>رخصة الالتزام النهائية</label>
                    <input type="number" step="0.01" id="AE_FIN" name="AE_FIN" value={formData.AE_FIN ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="CP_INT" className={formLabelClass}>اعتماد الدفع الأولي</label>
                    <input type="number" step="0.01" id="CP_INT" name="CP_INT" value={formData.CP_INT ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
                <div>
                    <label htmlFor="CP_FIN" className={formLabelClass}>اعتماد الدفع النهائي</label>
                    <input type="number" step="0.01" id="CP_FIN" name="CP_FIN" value={formData.CP_FIN ?? ''} onChange={handleNumberChange} className={formInputClass} />
                </div>
            </div>

            <div>
                <div className="flex items-center space-x-3 space-x-reverse mt-2">
                     <input 
                        type="checkbox" 
                        id="isClosed" 
                        name="isClosed" 
                        checked={formData.isClosed}
                        onChange={(e) => setFormData(prev => ({ ...prev, isClosed: e.target.checked }))}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                     />
                     <label htmlFor="isClosed" className="text-sm font-medium text-slate-700">تعليم العملية كمغلقة (لن يتم احتسابها في المجاميع)</label>
                </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 space-x-reverse border-t border-slate-200 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300">إلغاء</button>
                <button type="submit" className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">حفظ</button>
            </div>
        </form>
    );
}


// --- Main App Components ---
type View = 'home' | 'dashboard' | 'operation' | 'documents' | 'beneficiaries' | 'settings' | 'settings-programs' | 'settings-categories' | 'settings-directorate' | 'financial-situation';

const HomePage: React.FC<{ onNavigate: (view: View) => void }> = ({ onNavigate }) => {
    const mainButtonClass = "w-full md:w-56 bg-blue-600 text-white rounded-lg shadow-md p-6 text-center transform transition-transform hover:scale-105 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2";

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
            <header className="mb-12">
                 <h1 className="text-4xl md:text-5xl font-bold text-slate-800">تسيير العمليات المالية لنفقات الإستثمار</h1>
                 <h2 className="text-3xl md:text-4xl font-bold text-slate-700 mt-2">العنوان الثالث T3</h2>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <button onClick={() => onNavigate('dashboard')} className={mainButtonClass}>
                    <span className="text-2xl font-semibold">العملية</span>
                </button>
                 <button onClick={() => onNavigate('documents')} className={mainButtonClass}>
                    <span className="text-2xl font-semibold">الوثيقة</span>
                </button>
                 <button onClick={() => onNavigate('beneficiaries')} className={mainButtonClass}>
                    <span className="text-2xl font-semibold">المستفيد</span>
                </button>
                 <button onClick={() => onNavigate('financial-situation')} className={mainButtonClass}>
                    <span className="text-2xl font-semibold">الوضعية المالية (NC 13)</span>
                </button>
                 <button onClick={() => onNavigate('settings')} className={mainButtonClass}>
                    <span className="text-2xl font-semibold">الإعدادات</span>
                </button>
            </div>
        </div>
    );
};


const Dashboard: React.FC<{ 
    operations: Op[];
    engagements: Eng[];
    payments: Pai[];
    onSelectOperation: (id: number) => void;
    onAdd: () => void;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onBackToHome: () => void;
}> = ({ operations, engagements, payments, onSelectOperation, onAdd, onEdit, onDelete, onBackToHome }) => {
    const [selectedOpId, setSelectedOpId] = useState<number | null>(null);
    const tableContainerRef = useRef<HTMLDivElement>(null);

    const activeOperations = useMemo(() => operations.filter(op => !op.isClosed), [operations]);

    const totalBudget = useMemo(() => activeOperations.reduce((sum, op) => sum + (op.AE_FIN || 0), 0), [activeOperations]);
    const totalEngagements = useMemo(() => engagements.reduce((sum, eng) => {
        const op = activeOperations.find(o => o.ID_OP === eng.ID_OP);
        return op ? sum + (eng.M_ENG || 0) : sum;
    }, 0), [engagements, activeOperations]);
    const totalPayments = useMemo(() => payments.reduce((sum, pay) => {
        const op = activeOperations.find(o => o.ID_OP === pay.ID_OP);
        return op ? sum + (pay.M_PAI || 0) : sum;
    }, 0), [payments, activeOperations]);
    const totalPaymentCredit = useMemo(() => activeOperations.reduce((sum, op) => sum + (op.CP_FIN || 0), 0), [activeOperations]);
    
    const handlePrint = () => {
        if (!tableContainerRef.current) return;
        const printContent = tableContainerRef.current.innerHTML;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                <head>
                    <title>طباعة جدول العمليات</title>
                    <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: 'Tajawal', sans-serif; direction: rtl; }
                        @page { size: A4 landscape; margin: 1.5cm; }
                        table { width: 100%; border-collapse: collapse; font-size: 10px; }
                        th, td { border: 1px solid #ccc; padding: 6px; text-align: right; }
                        th { background-color: #f2f2f2; }
                        h1 { text-align: center; margin-bottom: 20px; }
                        tr:nth-child(even) { background-color: #f9f9f9; }
                    </style>
                </head>
                <body>
                    <h1>قائمة العمليات</h1>
                    ${printContent}
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    };

    return (
        <div className="space-y-8">
            <header>
                 <div className="flex justify-between items-center">
                    <h1 className="text-4xl font-bold text-slate-800">صفحة العمليات</h1>
                     <button onClick={onBackToHome} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800 font-medium">
                        <ArrowRightIcon className="h-5 w-5 transform" />
                        <span>العودة إلى الشاشة الرئيسية</span>
                    </button>
                </div>
                <p className="text-slate-500 mt-2">نظرة عامة على البيانات المالية للأشغال العمومية</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="اجمالي رخصة الإلتزام النهائية" value={formatCurrency(totalBudget)} subtitle={`${activeOperations.length} عملية جارية`} />
                <Card title="إجمالي الالتزامات" value={formatCurrency(totalEngagements)} />
                <Card title="إجمالي المدفوعات" value={formatCurrency(totalPayments)} />
                <Card title="اجمالي اعتماد الدفع" value={formatCurrency(totalPaymentCredit)} />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">قائمة العمليات</h2>
                     <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={onAdd} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة عملية</button>
                        <button onClick={handlePrint} className="px-4 py-2 text-sm bg-slate-600 text-white rounded-md hover:bg-slate-700">طباعة جدول العمليات</button>
                        <button onClick={() => selectedOpId && onSelectOperation(selectedOpId)} disabled={!selectedOpId} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed">التفاصيل</button>
                        <button onClick={() => selectedOpId && onEdit(selectedOpId)} disabled={!selectedOpId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                        <button onClick={() => selectedOpId && onDelete(selectedOpId)} disabled={!selectedOpId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto" ref={tableContainerRef}>
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">الحالة</th>
                                <th scope="col" className="px-6 py-3">العملية</th>
                                <th scope="col" className="px-6 py-3">رخصة الإلتزام النهائية</th>
                                <th scope="col" className="px-6 py-3">مجموع الإلتزامات</th>
                                <th scope="col" className="px-6 py-3">باقي رخصة الإلتزام</th>
                                <th scope="col" className="px-6 py-3">مجموع الدفع</th>
                                <th scope="col" className="px-6 py-3">اعتماد الدفع النهائي</th>
                                <th scope="col" className="px-6 py-3">مجموع الدفع للسنة الحالية</th>
                                <th scope="col" className="px-6 py-3">رصيد إعتماد الدفع</th>
                            </tr>
                        </thead>
                        <tbody>
                            {operations.map(op => {
                                const isClosed = op.isClosed;
                                const totalEngagedForOp = engagements
                                    .filter(e => e.ID_OP === op.ID_OP)
                                    .reduce((sum, eng) => sum + (eng.M_ENG || 0), 0);
                                const remainingAuth = (op.AE_FIN || 0) - totalEngagedForOp;
                                
                                const totalPaidForOp = payments
                                    .filter(p => p.ID_OP === op.ID_OP)
                                    .reduce((sum, pay) => sum + (pay.M_PAI || 0), 0);
                                
                                const currentYear = new Date().getFullYear().toString();
                                const totalPaidForOpCurrentYear = payments
                                    .filter(p => p.ID_OP === op.ID_OP && p.ANNEE === currentYear)
                                    .reduce((sum, pay) => sum + (pay.M_PAI || 0), 0);
                                
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedOpId === op.ID_OP 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : (isClosed ? 'bg-slate-50 text-slate-500 hover:bg-slate-100' : 'bg-white hover:bg-slate-50')
                                }`;

                                return (
                                <tr key={op.ID_OP} className={rowClasses} onClick={() => setSelectedOpId(op.ID_OP)}>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isClosed ? 'bg-gray-200 text-gray-800' : 'bg-green-100 text-green-800'}`}>
                                            {isClosed ? 'مغلقة' : 'جارية'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900 whitespace-nowrap" dir="ltr">{op.N_OP}</div>
                                        <div className="text-xs text-slate-600 mt-1">{op.INT_OP}</div>
                                    </td>
                                    <td className="px-6 py-4">{formatCurrency(op.AE_FIN)}</td>
                                    <td className="px-6 py-4 font-semibold text-orange-600">{formatCurrency(totalEngagedForOp)}</td>
                                    <td className="px-6 py-4 font-semibold text-red-600">{formatCurrency(remainingAuth)}</td>
                                    <td className="px-6 py-4 font-semibold text-green-600">{formatCurrency(totalPaidForOp)}</td>
                                    <td className="px-6 py-4">{formatCurrency(op.CP_FIN)}</td>
                                    <td className="px-6 py-4 font-semibold text-green-700">{formatCurrency(totalPaidForOpCurrentYear)}</td>
                                    <td className="px-6 py-4 font-semibold text-blue-600">{formatCurrency(op.CP_FIN! - totalPaidForOpCurrentYear)}</td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const DocumentsDashboard: React.FC<{ 
    pieces: Piece[];
    operations: Op[];
    lots: Lot[];
    lotPieces: LotPiece[];
    onAddPiece: (data?: any) => void;
    onEditPiece: (id: number) => void;
    onDeletePiece: (id: number) => void;
    onAddLotPiece: (piece: Piece) => void;
    onEditLotPiece: (id: number) => void;
    onDeleteLotPiece: (id: number) => void;
    onBackToHome: () => void;
}> = ({ pieces, operations, lots, lotPieces, onAddPiece, onEditPiece, onDeletePiece, onAddLotPiece, onEditLotPiece, onDeleteLotPiece, onBackToHome }) => {
    const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
    const [selectedLotPieceId, setSelectedLotPieceId] = useState<number | null>(null);
    const [selectedFilterOpId, setSelectedFilterOpId] = useState<string>('');
    const [selectedFilterNatPiece, setSelectedFilterNatPiece] = useState<string>('');

    const documentNatures = useMemo(() => {
        const natures = pieces.map(p => p.NAT_PIECE).filter(Boolean);
        return [...new Set(natures)] as string[];
    }, [pieces]);
    
    const selectedPiece = useMemo(() => {
        if (!selectedPieceId) return null;
        return pieces.find(p => p.ID_PIECE === selectedPieceId);
    }, [selectedPieceId, pieces]);

    const filteredPieces = useMemo(() => {
        return pieces.filter(piece => {
            const opMatch = !selectedFilterOpId || piece.ID_OP === Number(selectedFilterOpId);
            const natureMatch = !selectedFilterNatPiece || piece.NAT_PIECE === selectedFilterNatPiece;
            return opMatch && natureMatch;
        });
    }, [pieces, selectedFilterOpId, selectedFilterNatPiece]);

    const relatedLotPieces = useMemo(() => {
        if (!selectedPiece) return [];
        return lotPieces.filter(lp => lp.ID_PIECE === selectedPiece.ID_PIECE);
    }, [selectedPiece, lotPieces]);

    const selectedOperation = useMemo(() => {
        if (!selectedFilterOpId) return null;
        return operations.find(o => o.ID_OP === Number(selectedFilterOpId));
    }, [selectedFilterOpId, operations]);

    const showLotPieceTable = useMemo(() => {
        if (!selectedPiece) return false;
        const validNatures = ['صفقة', 'إتفاقية', 'ملحق'];
        return validNatures.includes(selectedPiece.NAT_PIECE!);
    }, [selectedPiece]);

    return (
        <div className="space-y-8">
            <header>
                <div className="flex justify-between items-center">
                    <h1 className="text-4xl font-bold text-slate-800">صفحة الوثائق</h1>
                    <button onClick={onBackToHome} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800 font-medium">
                        <ArrowRightIcon className="h-5 w-5 transform" />
                        <span>العودة إلى الشاشة الرئيسية</span>
                    </button>
                </div>
                <p className="text-slate-500 mt-2">إدارة جميع الوثائق المتعلقة بالعمليات</p>
            </header>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pb-4 border-b border-slate-200">
                    <div>
                        <label htmlFor="opFilter" className={formLabelClass}>فلترة حسب العملية</label>
                        <select
                            id="opFilter"
                            value={selectedFilterOpId}
                            onChange={(e) => setSelectedFilterOpId(e.target.value)}
                            className={formInputClass}
                        >
                            <option value="">-- كل العمليات --</option>
                            {operations.map(op => (
                                <option key={op.ID_OP} value={op.ID_OP}>{op.N_OP}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="natureFilter" className={formLabelClass}>فلترة حسب طبيعة الوثيقة</label>
                        <select
                            id="natureFilter"
                            value={selectedFilterNatPiece}
                            onChange={(e) => setSelectedFilterNatPiece(e.target.value)}
                            className={formInputClass}
                        >
                            <option value="">-- كل الأنواع --</option>
                            {documentNatures.map(nature => (
                                <option key={nature} value={nature}>{nature}</option>
                            ))}
                        </select>
                    </div>
                </div>
                
                {selectedOperation && (
                    <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="text-lg font-semibold text-blue-800">{selectedOperation.INT_OP}</h3>
                    </div>
                )}

                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">قائمة الوثائق</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => onAddPiece(selectedFilterOpId ? { ID_OP: Number(selectedFilterOpId) } : {})} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة وثيقة</button>
                        <button onClick={() => selectedPieceId && onEditPiece(selectedPieceId)} disabled={!selectedPieceId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                        <button onClick={() => selectedPieceId && onDeletePiece(selectedPieceId)} disabled={!selectedPieceId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">الوثيقة</th>
                                <th scope="col" className="px-6 py-3">المستفيد</th>
                                <th scope="col" className="px-6 py-3">المبلغ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPieces.map(piece => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedPieceId === piece.ID_PIECE 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={piece.ID_PIECE} className={rowClasses} onClick={() => setSelectedPieceId(piece.ID_PIECE)}>
                                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{piece.PIECE}</th>
                                    <td className="px-6 py-4">{piece.BEN || 'N/A'}</td>
                                    <td className="px-6 py-4">{formatCurrency(piece.M_PIECE)}</td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 {showLotPieceTable && selectedPiece && (
                    <div className="mt-8 pt-6 border-t border-slate-200">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-slate-700">حصة الوثيقة: {selectedPiece.PIECE}</h3>
                             <div className="flex items-center space-x-2 space-x-reverse">
                                <button onClick={() => onAddLotPiece(selectedPiece)} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">إضافة حصة</button>
                                <button onClick={() => selectedLotPieceId && onEditLotPiece(selectedLotPieceId)} disabled={!selectedLotPieceId} className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                                <button onClick={() => selectedLotPieceId && onDeleteLotPiece(selectedLotPieceId)} disabled={!selectedLotPieceId} className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-right text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-2">رقم الحصة</th>
                                        <th className="px-4 py-2">موضوع الحصة</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {relatedLotPieces.map(lp => {
                                        const rowClasses = `border-b cursor-pointer ${
                                            selectedLotPieceId === lp.ID_LOT_PIECE 
                                                ? 'bg-blue-100 hover:bg-blue-200' 
                                                : 'bg-white hover:bg-slate-50'
                                        }`;
                                        return (
                                        <tr key={lp.ID_LOT_PIECE} className={rowClasses} onClick={() => setSelectedLotPieceId(lp.ID_LOT_PIECE)}>
                                            <td className="px-4 py-2">{lp.N_LOT}</td>
                                            <td className="px-4 py-2">{lp.INT_LOT}</td>
                                        </tr>
                                    );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const BeneficiariesDashboard: React.FC<{ 
    beneficiaries: Ben[];
    onAdd: () => void;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onBackToHome: () => void;
}> = ({ beneficiaries, onAdd, onEdit, onDelete, onBackToHome }) => {
    const [selectedBenId, setSelectedBenId] = useState<number | null>(null);

    return (
        <div className="space-y-8">
            <header>
                <div className="flex justify-between items-center">
                    <h1 className="text-4xl font-bold text-slate-800">صفحة المستفيدين</h1>
                    <button onClick={onBackToHome} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800 font-medium">
                        <ArrowRightIcon className="h-5 w-5 transform" />
                        <span>العودة إلى الشاشة الرئيسية</span>
                    </button>
                </div>
                <p className="text-slate-500 mt-2">إدارة بيانات المستفيدين</p>
            </header>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">قائمة المستفيدين</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={onAdd} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة مستفيد</button>
                        <button onClick={() => selectedBenId && onEdit(selectedBenId)} disabled={!selectedBenId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedBenId && onDelete(selectedBenId)} disabled={!selectedBenId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">الاسم</th>
                                <th className="px-6 py-3">العنوان</th>
                                <th className="px-6 py-3">رقم الحساب</th>
                                <th className="px-6 py-3">البنك</th>
                                <th className="px-6 py-3">السجل التجاري</th>
                                <th className="px-6 py-3">التعريف الجبائي</th>
                            </tr>
                        </thead>
                        <tbody>
                            {beneficiaries.map(ben => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedBenId === ben.ID_BEN 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={ben.ID_BEN} className={rowClasses} onClick={() => setSelectedBenId(ben.ID_BEN)}>
                                    <td className="px-6 py-4 font-medium text-slate-900">{ben.BEN}</td>
                                    <td className="px-6 py-4">{ben.ADRESSE}</td>
                                    <td className="px-6 py-4">{ben.N_COMPTE}</td>
                                    <td className="px-6 py-4">{ben.BANQUE}</td>
                                    <td className="px-6 py-4">{ben.RC}</td>
                                    <td className="px-6 py-4">{ben.CODEF}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const SettingsPage: React.FC<{ onNavigate: (view: View) => void, onBackToHome: () => void }> = ({ onNavigate, onBackToHome }) => {
    const buttonClass = "w-full md:w-56 bg-white border border-slate-300 text-slate-700 rounded-lg shadow-sm p-6 text-center transform transition-transform hover:scale-105 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500";
    return (
        <div className="space-y-8">
            <header>
                <div className="flex justify-between items-center">
                    <h1 className="text-4xl font-bold text-slate-800">الإعدادات</h1>
                     <button onClick={onBackToHome} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800 font-medium">
                        <ArrowRightIcon className="h-5 w-5 transform" />
                        <span>العودة إلى الشاشة الرئيسية</span>
                    </button>
                </div>
                <p className="text-slate-500 mt-2">إدارة البيانات الأساسية للنظام</p>
            </header>
            <div className="flex flex-col items-center justify-center gap-6 pt-10">
                 <button onClick={() => onNavigate('settings-programs')} className={buttonClass}>
                    <span className="text-2xl font-semibold">البرنامج</span>
                </button>
                <button onClick={() => onNavigate('settings-categories')} className={buttonClass}>
                    <span className="text-2xl font-semibold">الصنف</span>
                </button>
                 <button onClick={() => onNavigate('settings-directorate')} className={buttonClass}>
                    <span className="text-2xl font-semibold">المديرية</span>
                </button>
            </div>
        </div>
    )
};

const ProgramsSettingsPage: React.FC<{ 
    programs: Prog[];
    subPrograms: Sprog[];
    onAdd: (entity: 'prog' | 'sprog', data?: any) => void;
    onEdit: (entity: 'prog' | 'sprog', id: number) => void;
    onDelete: (entity: 'prog' | 'sprog', id: number) => void;
    onBack: () => void; 
}> = ({ programs, subPrograms, onAdd, onEdit, onDelete, onBack }) => {
    const [selectedProgId, setSelectedProgId] = useState<number | null>(null);
    const [selectedSprogId, setSelectedSprogId] = useState<number | null>(null);
    const programImportRef = useRef<HTMLInputElement>(null);
    const subProgramImportRef = useRef<HTMLInputElement>(null);

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>, type: 'prog' | 'sprog') => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        console.log(`Importing ${type === 'prog' ? 'programs' : 'sub-programs'} from file:`, file.name);

        // NOTE: To fully implement Excel file parsing, a library like 'xlsx' (SheetJS)
        // would be required. The following is a placeholder for the file handling logic.
        alert(`تم اختيار الملف "${file.name}".\nلاستكمال عملية الاستيراد، يلزم وجود مكتبة متخصصة لمعالجة ملفات Excel.`);
        
        // Reset file input value to allow importing the same file again
        if (event.target) {
            event.target.value = '';
        }
    };

    const filteredSubPrograms = useMemo(() => {
        if (!selectedProgId) {
            return [];
        }
        const selectedProgram = programs.find(p => p.ID_PROG === selectedProgId);
        if (!selectedProgram) {
            return [];
        }
        return subPrograms.filter(sp => sp.PROG === selectedProgram.PROG);
    }, [selectedProgId, programs, subPrograms]);

    return (
        <div className="space-y-8">
            <input 
                type="file" 
                ref={programImportRef} 
                style={{ display: 'none' }} 
                accept=".xlsx, .xls"
                onChange={(e) => handleFileImport(e, 'prog')}
            />
            <input 
                type="file" 
                ref={subProgramImportRef} 
                style={{ display: 'none' }} 
                accept=".xlsx, .xls"
                onChange={(e) => handleFileImport(e, 'sprog')}
            />

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">إدارة البرامج</h1>
                <button onClick={onBack} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800">
                    <ArrowRightIcon className="h-5 w-5" />
                    <span>العودة إلى الإعدادات</span>
                </button>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">البرامج</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => programImportRef.current?.click()} className="px-4 py-2 text-sm bg-slate-500 text-white rounded-md hover:bg-slate-600">استيراد</button>
                        <button onClick={() => onAdd('prog')} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة برنامج</button>
                        <button onClick={() => selectedProgId && onEdit('prog', selectedProgId)} disabled={!selectedProgId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedProgId && onDelete('prog', selectedProgId)} disabled={!selectedProgId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">رقم البرنامج</th>
                                <th className="px-6 py-3">عنوان البرنامج</th>
                            </tr>
                        </thead>
                        <tbody>
                            {programs.map(prog => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedProgId === prog.ID_PROG 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={prog.ID_PROG} className={rowClasses} onClick={() => setSelectedProgId(prog.ID_PROG)}>
                                    <td className="px-6 py-4 font-medium">{prog.PROG}</td>
                                    <td className="px-6 py-4">{prog.INT_PROG}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

             <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">البرامج الفرعية</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => subProgramImportRef.current?.click()} className="px-4 py-2 text-sm bg-slate-500 text-white rounded-md hover:bg-slate-600">استيراد</button>
                        <button onClick={() => {
                            const selectedProgram = programs.find(p => p.ID_PROG === selectedProgId);
                            onAdd('sprog', selectedProgram ? { PROG: selectedProgram.PROG } : undefined)
                        }} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة برنامج فرعي</button>
                        <button onClick={() => selectedSprogId && onEdit('sprog', selectedSprogId)} disabled={!selectedSprogId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedSprogId && onDelete('sprog', selectedSprogId)} disabled={!selectedSprogId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">البرنامج</th>
                                <th className="px-6 py-3">رقم البرنامج الفرعي</th>
                                <th className="px-6 py-3">عنوان البرنامج الفرعي</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubPrograms.map(sprog => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedSprogId === sprog.ID_SPROG 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={sprog.ID_SPROG} className={rowClasses} onClick={() => setSelectedSprogId(sprog.ID_SPROG)}>
                                    <td className="px-6 py-4">{sprog.PROG}</td>
                                    <td className="px-6 py-4 font-medium">{sprog.SPROG}</td>
                                    <td className="px-6 py-4">{sprog.INT_SPROG}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const CategoriesSettingsPage: React.FC<{ 
    categories: Cat[];
    subCategories: Scat[];
    onAdd: (entity: 'cat' | 'scat', data?: any) => void;
    onEdit: (entity: 'cat' | 'scat', id: number) => void;
    onDelete: (entity: 'cat' | 'scat', id: number) => void;
    onBack: () => void;
}> = ({ categories, subCategories, onAdd, onEdit, onDelete, onBack }) => {
    const [selectedCatId, setSelectedCatId] = useState<number | null>(null);
    const [selectedScatId, setSelectedScatId] = useState<number | null>(null);

    const selectedCategory = useMemo(() => {
        if (!selectedCatId) return null;
        return categories.find(c => c.ID_CAT === selectedCatId);
    }, [selectedCatId, categories]);

    const filteredSubCategories = useMemo(() => {
        if (!selectedCategory) return [];
        return subCategories.filter(sc => sc.C_CAT === selectedCategory.C_CAT);
    }, [selectedCategory, subCategories]);
    
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">إدارة الأصناف</h1>
                <button onClick={onBack} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800">
                    <ArrowRightIcon className="h-5 w-5" />
                    <span>العودة إلى الإعدادات</span>
                </button>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">الأصناف</h2>
                     <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => onAdd('cat')} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة صنف</button>
                        <button onClick={() => selectedCatId && onEdit('cat', selectedCatId)} disabled={!selectedCatId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedCatId && onDelete('cat', selectedCatId)} disabled={!selectedCatId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">رمز الصنف</th>
                                <th className="px-6 py-3">عنوان الصنف</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map(cat => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedCatId === cat.ID_CAT 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={cat.ID_CAT} className={rowClasses} onClick={() => setSelectedCatId(cat.ID_CAT)}>
                                    <td className="px-6 py-4 font-medium">{cat.C_CAT}</td>
                                    <td className="px-6 py-4">{cat.INT_CAT}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
             <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">الأصناف الفرعية</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => selectedCategory && onAdd('scat', { C_CAT: selectedCategory.C_CAT })} disabled={!selectedCategory} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-slate-300">إضافة صنف فرعي</button>
                        <button onClick={() => selectedScatId && onEdit('scat', selectedScatId)} disabled={!selectedScatId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedScatId && onDelete('scat', selectedScatId)} disabled={!selectedScatId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                     <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">الصنف</th>
                                <th className="px-6 py-3">رمز الصنف الفرعي</th>
                                <th className="px-6 py-3">عنوان الصنف الفرعي</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubCategories.map(scat => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedScatId === scat.ID_SCAT 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={scat.ID_SCAT} className={rowClasses} onClick={() => setSelectedScatId(scat.ID_SCAT)}>
                                    <td className="px-6 py-4">{scat.C_CAT}</td>
                                    <td className="px-6 py-4 font-medium">{scat.C_SCAT}</td>
                                    <td className="px-6 py-4">{scat.INT_SCAT}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const DirectorateSettingsPage: React.FC<{
    portfolios: Por[];
    onAdd: (entity: 'por') => void;
    onEdit: (entity: 'por', id: number) => void;
    onDelete: (entity: 'por', id: number) => void;
    onBack: () => void;
}> = ({ portfolios, onAdd, onEdit, onDelete, onBack }) => {
    const [selectedPorId, setSelectedPorId] = useState<number | null>(null);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">إدارة المديريات</h1>
                <button onClick={onBack} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800">
                    <ArrowRightIcon className="h-5 w-5" />
                    <span>العودة إلى الإعدادات</span>
                </button>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-700">المديريات</h2>
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => onAdd('por')} className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">إضافة مديرية</button>
                        <button onClick={() => selectedPorId && onEdit('por', selectedPorId)} disabled={!selectedPorId} className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300">تعديل</button>
                        <button onClick={() => selectedPorId && onDelete('por', selectedPorId)} disabled={!selectedPorId} className="px-4 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">الرمز</th>
                                <th className="px-6 py-3">العنوان</th>
                                <th className="px-6 py-3">المديرية</th>
                                <th className="px-6 py-3">رمز آمر بالصرف</th>
                                <th className="px-6 py-3">رمز النشاط</th>
                                <th className="px-6 py-3">عنوان النشاط</th>
                            </tr>
                        </thead>
                        <tbody>
                            {portfolios.map(por => {
                                const rowClasses = `border-b cursor-pointer ${
                                    selectedPorId === por.ID_POR 
                                        ? 'bg-blue-100 hover:bg-blue-200' 
                                        : 'bg-white hover:bg-slate-50'
                                }`;
                                return (
                                <tr key={por.ID_POR} className={rowClasses} onClick={() => setSelectedPorId(por.ID_POR)}>
                                    <td className="px-6 py-4 font-medium">{por.POR}</td>
                                    <td className="px-6 py-4">{por.INT_PORT}</td>
                                    <td className="px-6 py-4">{por.DIR}</td>
                                    <td className="px-6 py-4">{por.ORD}</td>
                                    <td className="px-6 py-4">{por.ACTION}</td>
                                    <td className="px-6 py-4">{por.INT_ACTION}</td>
                                </tr>
                            );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


const FinancialSituationPage: React.FC<{
    operations: Op[];
    payments: Pai[];
    pieces: Piece[];
    engagements: Eng[];
    lotPieces: LotPiece[];
    lots: Lot[];
    ods: Ods[];
    onBackToHome: () => void;
}> = ({ operations, payments, pieces, engagements, lotPieces, lots, ods, onBackToHome }) => {
    const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState<string>((new Date().getMonth() + 1).toString());
    const [selectedProjectOpId, setSelectedProjectOpId] = useState<string>('');
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

    const years = useMemo(() => {
        const paymentYears = payments.map(p => p.ANNEE).filter(Boolean) as string[];
        const uniqueYears = [...new Set(paymentYears)];
        const currentYear = new Date().getFullYear().toString();
        if (!uniqueYears.includes(currentYear)) {
            uniqueYears.push(currentYear);
        }
        return uniqueYears.sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
    }, [payments]);
    
    const months = [
        { value: '1', label: 'جانفي' }, { value: '2', label: 'فيفري' }, { value: '3', label: 'مارس' },
        { value: '4', label: 'أفريل' }, { value: '5', label: 'ماي' }, { value: '6', label: 'جوان' },
        { value: '7', label: 'جويلية' }, { value: '8', label: 'أوت' }, { value: '9', label: 'سبتمبر' },
        { value: '10', label: 'أكتوبر' }, { value: '11', label: 'نوفمبر' }, { value: '12', label: 'ديسمبر' }
    ];

    const tableData = useMemo(() => {
        const activeOperations = operations.filter(op => !op.isClosed);
        return activeOperations.map(op => {
            const opPayments = payments.filter(p => p.ID_OP === op.ID_OP);
            const paymentsInYear = opPayments.filter(p => p.ANNEE === selectedYear);

            const getMonthFromDate = (dateStr: string | null | undefined) => {
                if (!dateStr) return 0;
                const formatted = smartFormatDate(dateStr);
                const parts = formatted.split('/');
                return parts.length === 3 ? parseInt(parts[1], 10) : 0;
            };

            const previousPaymentsForYear = paymentsInYear
                .filter(p => getMonthFromDate(p.DATE_PAI) < parseInt(selectedMonth, 10))
                .reduce((sum, p) => sum + (p.M_PAI || 0), 0);
            
            const paymentsForMonth = paymentsInYear
                .filter(p => getMonthFromDate(p.DATE_PAI) === parseInt(selectedMonth, 10))
                .reduce((sum, p) => sum + (p.M_PAI || 0), 0);
            
            const totalPaymentsForYearAndMonth = previousPaymentsForYear + paymentsForMonth;
            
            const remainingCredit = (op.CP_FIN || 0) - totalPaymentsForYearAndMonth;

            return {
                id: op.ID_OP,
                operationNumber: op.N_OP,
                operationTitle: op.INT_OP,
                finalCredit: op.CP_FIN || 0,
                previousPaymentsForYear,
                paymentsForMonth,
                totalPayments: totalPaymentsForYearAndMonth,
                remainingCredit,
            };
        });
    }, [operations, payments, selectedYear, selectedMonth]);

    const projectTrackingData = useMemo(() => {
        let baseProjects = pieces.filter(p => p.NAT_PIECE === 'صفقة' || p.NAT_PIECE === 'إتفاقية');
    
        if (selectedProjectOpId) {
            baseProjects = baseProjects.filter(p => p.ID_OP === Number(selectedProjectOpId));
        }
    
        return baseProjects.map(basePiece => {
            const amendments = pieces.filter(p => p.ID_PIECE_INIT === basePiece.ID_PIECE && p.NAT_PIECE === 'ملحق');
            
            const finalAmount = (basePiece.M_PIECE || 0) + amendments.reduce((sum, amend) => sum + (amend.M_PIECE || 0), 0);
            
            const allProjectPieces = [basePiece, ...amendments];
            const allProjectPieceStrings = allProjectPieces.map(p => p.PIECE).filter(Boolean) as string[];
    
            const relatedEngagements = engagements.filter(eng => eng.PIECE && allProjectPieceStrings.includes(eng.PIECE));
            const relatedEngagementIds = new Set(relatedEngagements.map(eng => eng.ID_ENG));
            const totalPaid = payments
                .filter(pay => pay.ID_ENG && relatedEngagementIds.has(pay.ID_ENG))
                .reduce((sum, pay) => sum + (pay.M_PAI || 0), 0);
                
            const relatedLotPiecesForBasePiece = lotPieces.filter(lp => lp.ID_PIECE === basePiece.ID_PIECE);
    
            const commitmentAuth = relatedLotPiecesForBasePiece.reduce((sum, lp) => {
                const lot = lots.find(l => l.N_LOT === lp.N_LOT && l.ID_OP === basePiece.ID_OP);
                return sum + (lot?.M_FIN || lot?.M_INIT || 0);
            }, 0);

            const remaining = finalAmount - totalPaid;
            const percentage = finalAmount > 0 ? (totalPaid / finalAmount) * 100 : 0;
    
            return {
                id: basePiece.ID_PIECE,
                projectInfo: {
                    pieceText: basePiece.PIECE,
                    lots: relatedLotPiecesForBasePiece.map(lp => ({ number: lp.N_LOT, title: lp.INT_LOT })),
                },
                beneficiary: basePiece.BEN || 'N/A',
                commitmentAuth,
                finalAmount,
                totalPaid,
                remaining,
                percentage,
            };
        });
    }, [pieces, lotPieces, engagements, payments, selectedProjectOpId, lots]);

    const filteredServiceOrders = useMemo(() => {
        if (!selectedProjectId) {
            return [];
        }
        return ods.filter(order => order.ID_PIECE === selectedProjectId);
    }, [selectedProjectId, ods]);


    return (
        <div className="space-y-8">
            <header>
                 <div className="flex justify-between items-center">
                    <h1 className="text-4xl font-bold text-slate-800">الوضعية المالية (NC 13)</h1>
                     <button onClick={onBackToHome} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800 font-medium">
                        <ArrowRightIcon className="h-5 w-5 transform" />
                        <span>العودة إلى الشاشة الرئيسية</span>
                    </button>
                </div>
                <p className="text-slate-500 mt-2">عرض الوضعية المالية للعمليات حسب الفترة</p>
            </header>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                        <label htmlFor="year-filter" className={formLabelClass}>السنة</label>
                        <select id="year-filter" value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className={`${formInputClass} text-blue-900 font-semibold`}>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="month-filter" className={formLabelClass}>الشهر</label>
                        <select id="month-filter" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className={`${formInputClass} text-blue-900 font-semibold`}>
                             {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                    </div>
                </div>

                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">رقم و عنوان العملية</th>
                                <th scope="col" className="px-6 py-3">اعتماد الدفع النهائي</th>
                                <th scope="col" className="px-6 py-3">الدفع السابق للسنة</th>
                                <th scope="col" className="px-6 py-3">الدفع للشهر</th>
                                <th scope="col" className="px-6 py-3">مجموع الدفع</th>
                                <th scope="col" className="px-6 py-3">باقي رصيد اعتماد الدفع</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map(row => (
                                <tr key={row.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        <div className="font-semibold" dir="ltr">{row.operationNumber}</div>
                                        <div className="text-xs text-slate-600 mt-1">{row.operationTitle}</div>
                                    </td>
                                    <td className="px-6 py-4">{formatCurrency(row.finalCredit)}</td>
                                    <td className="px-6 py-4">{formatCurrency(row.previousPaymentsForYear)}</td>
                                    <td className="px-6 py-4">{formatCurrency(row.paymentsForMonth)}</td>
                                    <td className="px-6 py-4 font-semibold text-green-600">{formatCurrency(row.totalPayments)}</td>
                                    <td className="px-6 py-4 font-semibold text-blue-600">{formatCurrency(row.remainingCredit)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md mt-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-slate-700">متابعة المشاريع</h2>
                    <div className="w-1/3">
                        <label htmlFor="project-op-filter" className={formLabelClass}>تصفية حسب العملية</label>
                        <select 
                            id="project-op-filter" 
                            value={selectedProjectOpId} 
                            onChange={e => setSelectedProjectOpId(e.target.value)} 
                            className={`${formInputClass} text-blue-900 font-semibold`}
                        >
                            <option value="">-- كل العمليات --</option>
                            {operations.map(op => <option key={op.ID_OP} value={op.ID_OP}>{op.N_OP}</option>)}
                        </select>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">المشروع</th>
                                <th scope="col" className="px-6 py-3">المستفيد</th>
                                <th scope="col" className="px-6 py-3">رخصة الالتزام للحصة</th>
                                <th scope="col" className="px-6 py-3">مبلغ الملتزم النهائي</th>
                                <th scope="col" className="px-6 py-3">مبلغ الدفع</th>
                                <th scope="col" className="px-6 py-3">باقي الانجاز للمشروع</th>
                                <th scope="col" className="px-6 py-3">نسبة إنجاز المشروع</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projectTrackingData.length > 0 ? projectTrackingData.map(row => (
                                <tr 
                                    key={row.id} 
                                    className={`border-b cursor-pointer ${selectedProjectId === row.id ? 'bg-blue-100 hover:bg-blue-200' : 'bg-white hover:bg-slate-50'}`}
                                    onClick={() => setSelectedProjectId(row.id)}
                                >
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        <p className="font-semibold">{row.projectInfo.pieceText}</p>
                                        {row.projectInfo.lots.map((lot, index) => (
                                            <p key={index} className="text-xs text-slate-600 mt-1">
                                                - الحصة: {lot.number} - {lot.title}
                                            </p>
                                        ))}
                                    </td>
                                    <td className="px-6 py-4">{row.beneficiary}</td>
                                    <td className="px-6 py-4">{formatCurrency(row.commitmentAuth)}</td>
                                    <td className="px-6 py-4 font-semibold text-indigo-600">{formatCurrency(row.finalAmount)}</td>
                                    <td className="px-6 py-4 font-semibold text-green-600">{formatCurrency(row.totalPaid)}</td>
                                    <td className="px-6 py-4 font-semibold text-red-600">{formatCurrency(row.remaining)}</td>
                                    <td className="px-6 py-4 font-semibold text-blue-600">{row.percentage.toFixed(2)}%</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={7} className="text-center py-4 text-slate-500">لا توجد مشاريع تطابق معايير التصفية.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {selectedProjectId && (
                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-slate-700">أوامر الخدمة للمشروع المحدد</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-right text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">رقم و تاريخ أمر الخدمة</th>
                                        <th scope="col" className="px-6 py-3">طبيعة أمر الخدمة</th>
                                        <th scope="col" className="px-6 py-3">تاريخ طبيعة أمر الخدمة</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredServiceOrders.length > 0 ? filteredServiceOrders.map(order => (
                                        <tr key={order.ID_ODS} className="bg-white border-b hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{order.N_ODS}</div>
                                                <div className="text-xs text-slate-600 mt-1">{smartFormatDate(order.DATE_ODS)}</div>
                                            </td>
                                            <td className="px-6 py-4">{order.NAT_ODS}</td>
                                            <td className="px-6 py-4">{smartFormatDate(order.DATE_NAT_ODS)}</td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={3} className="text-center py-4 text-slate-500">لا توجد أوامر خدمة لهذا المشروع.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


type EntityType = 'op' | 'eng' | 'pai' | 'lot' | 'piece' | 'ben' | 'prog' | 'sprog' | 'cat' | 'scat' | 'por' | 'lotPiece';
type PrintDocType = 'engagement' | 'payment_card' | 'payment_voucher' | 'mandate' | 'notice' | 'certificate' | 'journal';

interface OperationDetailsProps {
    opId: number;
    operations: Op[];
    engagements: Eng[];
    payments: Pai[];
    lots: Lot[];
    pieces: Piece[];
    lotPieces: LotPiece[];
    onBack: () => void;
    onAdd: (type: EntityType) => void;
    onEdit: (type: EntityType, id: number) => void;
    onDelete: (type: EntityType, id: number) => void;
    onPrint: (docType: PrintDocType, id: number) => void;
}

const OperationDetails: React.FC<OperationDetailsProps> = ({ opId, operations, engagements, payments, lots, pieces, lotPieces, onBack, onAdd, onEdit, onDelete, onPrint }) => {
    const [selectedEngId, setSelectedEngId] = useState<number | null>(null);
    const [selectedPaiId, setSelectedPaiId] = useState<number | null>(null);
    const [selectedLotId, setSelectedLotId] = useState<number | null>(null);
    const paymentsTableRef = useRef<HTMLDivElement>(null);

    const operation = useMemo(() => operations.find(o => o.ID_OP === opId), [opId, operations]);
    const opEngagements = useMemo(() => engagements.filter(e => e.ID_OP === opId), [opId, engagements]);
    const opPayments = useMemo(() => payments.filter(p => p.ID_OP === opId), [opId, payments]);
    const opLots = useMemo(() => lots.filter(l => l.ID_OP === opId), [opId, lots]);

    const handlePrintPaymentsTable = () => {
        if (!paymentsTableRef.current || !operation) return;

        const printContent = paymentsTableRef.current.innerHTML;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                <head>
                    <title>جدول حوالات الدفع للعملية: ${operation.N_OP}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: 'Tajawal', sans-serif; direction: rtl; }
                        @page { size: A4 landscape; margin: 1.5cm; }
                        table { width: 100%; border-collapse: collapse; font-size: 10px; }
                        th, td { border: 1px solid #ccc; padding: 6px; text-align: right; }
                        th { background-color: #f2f2f2; }
                        h1, h2 { text-align: center; margin-bottom: 20px; }
                        tr:nth-child(even) { background-color: #f9f9f9; }
                    </style>
                </head>
                <body>
                    <h1>جدول حوالات الدفع</h1>
                    <h2>العملية: ${operation.N_OP} - ${operation.INT_OP}</h2>
                    ${printContent}
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    };

    if (!operation) {
        return <div className="text-center p-8">لم يتم العثور على العملية.</div>;
    }
    
    const totalEngaged = opEngagements.reduce((acc, curr) => acc + (curr.M_ENG || 0), 0);
    const totalPaid = opPayments.reduce((acc, curr) => acc + (curr.M_PAI || 0), 0);
    const budget = operation.AE_FIN || 0;
    const remainingBalance = budget - totalEngaged;

    const currentYear = new Date().getFullYear().toString();
    const totalPaidForOpCurrentYear = opPayments
        .filter(p => p.ANNEE === currentYear)
        .reduce((sum, pay) => sum + (pay.M_PAI || 0), 0);
    const remainingPaymentCreditCurrentYear = (operation.CP_FIN || 0) - totalPaidForOpCurrentYear;
    
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                 <button onClick={onBack} className="flex items-center space-x-2 space-x-reverse text-blue-600 hover:text-blue-800">
                    <ArrowRightIcon className="h-5 w-5 transform" />
                    <span>العودة إلى اللوحة الرئيسية</span>
                </button>
                <h1 className="text-3xl font-bold text-slate-800">تفاصيل العملية</h1>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <h2 className="text-xl font-semibold text-slate-800 mb-4 pb-4 border-b border-slate-200">{operation.INT_OP}</h2>
                <div className="flex flex-col md:flex-row md:items-stretch md:justify-around gap-4 mt-4">
                    <div className="flex-1 p-4 rounded-lg bg-slate-50 border border-slate-200 text-center flex flex-col justify-center">
                        <p className="text-sm font-medium text-slate-600">رقم العملية</p>
                        <p className="mt-1 text-2xl font-bold text-slate-800 font-mono tracking-wider" dir="ltr">
                            {operation.N_OP}
                        </p>
                    </div>

                    <div className="flex-1 p-4 rounded-lg bg-slate-50 border border-slate-200 text-center flex flex-col justify-center">
                        <p className="text-sm font-medium text-slate-600">رخصة الالتزام النهائية</p>
                        <p className="mt-1 text-2xl font-bold text-indigo-700">
                            {formatCurrency(operation.AE_FIN)}
                        </p>
                    </div>
                </div>
            </div>
            
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <Card title="المبلغ الملتزم به" value={formatCurrency(totalEngaged)} />
                <Card title="المبلغ المدفوع" value={formatCurrency(totalPaid)} />
                <Card title="الرصيد المتبقي (رخصة إلتزام)" value={formatCurrency(remainingBalance)} />
                <Card title="رصيد اعتماد الدفع (للسنة الحالية)" value={formatCurrency(remainingPaymentCreditCurrentYear)} />
                <Card title="عدد بطاقات الالتزام" value={opEngagements.length} />
                <Card title="عدد الحصص" value={opLots.length} />
                <Card title="عدد بطاقات الدفع" value={opPayments.length} />
            </div>

            {/* Engagements Table */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-700">الالتزامات</h3>
                     <div className="flex items-center space-x-2 space-x-reverse">
                        <button 
                            onClick={() => selectedEngId && onPrint('engagement', selectedEngId)} 
                            disabled={!selectedEngId} 
                            className="px-3 py-1 text-sm bg-cyan-500 text-white rounded-md hover:bg-cyan-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            طباعة بطاقة الالتزام
                        </button>
                        <button onClick={() => onAdd('eng')} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">إضافة التزام</button>
                        <button onClick={() => selectedEngId && onEdit('eng', selectedEngId)} disabled={!selectedEngId} className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                        <button onClick={() => selectedEngId && onDelete('eng', selectedEngId)} disabled={!selectedEngId} className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-4 py-2">رقم الالتزام</th>
                                <th className="px-4 py-2">الموضوع</th>
                                <th className="px-4 py-2">المبلغ</th>
                                <th className="px-4 py-2">التاريخ</th>
                                <th className="px-4 py-2">رقم تأشيرة المراقب الميزانياتي</th>
                                <th className="px-4 py-2">تاريخ تأشيرة المراقب الميزانياتي</th>
                            </tr>
                        </thead>
                        <tbody>
                            {opEngagements.length > 0 ? (
                                opEngagements.map(eng => {
                                    const isNotApproved = !eng.N_VISA_CB;
                                    const rowClasses = `border-b cursor-pointer ${
                                        selectedEngId === eng.ID_ENG
                                            ? 'bg-blue-100 hover:bg-blue-200'
                                            : (isNotApproved ? 'bg-red-50 hover:bg-red-100' : 'bg-white hover:bg-slate-50')
                                    }`;
                                    return (
                                        <tr key={eng.ID_ENG} className={rowClasses} onClick={() => setSelectedEngId(eng.ID_ENG)}>
                                            <td className="px-4 py-2">{eng.ANNEE}/{eng.N_ENG}</td>
                                            <td className="px-4 py-2">{eng.OB_ENG}</td>
                                            <td className="px-4 py-2">{formatCurrency(eng.M_ENG)}</td>
                                            <td className="px-4 py-2">{smartFormatDate(eng.DATE_ENG)}</td>
                                            <td className="px-4 py-2">{eng.N_VISA_CB || '-'}</td>
                                            <td className="px-4 py-2">{smartFormatDate(eng.DATE_VISA_CB)}</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-4 text-slate-500">لا توجد التزامات لهذه العملية بعد.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payments Table */}
             <div className="bg-white p-6 rounded-xl shadow-md">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-700">المدفوعات</h3>
                    <div className="flex items-center space-x-reverse flex-wrap gap-2">
                         <button
                            onClick={handlePrintPaymentsTable}
                            className="px-3 py-1 text-sm bg-gray-500 text-white rounded-md hover:bg-gray-600"
                        >
                            طباعة جدول حولات الدفع
                        </button>
                        <button
                            onClick={() => selectedPaiId && onPrint('notice', selectedPaiId)}
                            disabled={!selectedPaiId}
                            className="px-3 py-1 text-sm bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            طباعة إعلان بالدفع
                        </button>
                        <button
                            onClick={() => selectedPaiId && onPrint('payment_voucher', selectedPaiId)}
                            disabled={!selectedPaiId}
                            className="px-3 py-1 text-sm bg-purple-500 text-white rounded-md hover:bg-purple-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            طباعة حوالة الدفع
                        </button>
                        <button
                            onClick={() => selectedPaiId && onPrint('certificate', selectedPaiId)}
                            disabled={!selectedPaiId}
                            className="px-3 py-1 text-sm bg-teal-500 text-white rounded-md hover:bg-teal-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            طباعة شهادة الدفع
                        </button>
                        <button
                            onClick={() => selectedPaiId && onPrint('payment_card', selectedPaiId)}
                            disabled={!selectedPaiId}
                            className="px-3 py-1 text-sm bg-cyan-500 text-white rounded-md hover:bg-cyan-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            طباعة بطاقة الدفع
                        </button>
                        <button onClick={() => onAdd('pai')} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">إضافة دفع</button>
                        <button onClick={() => selectedPaiId && onEdit('pai', selectedPaiId)} disabled={!selectedPaiId} className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                        <button onClick={() => selectedPaiId && onDelete('pai', selectedPaiId)} disabled={!selectedPaiId} className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto" ref={paymentsTableRef}>
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-4 py-2">رقم الدفع</th>
                                <th className="px-4 py-2">الالتزام المتعلق</th>
                                <th className="px-4 py-2">الوثيقة</th>
                                <th className="px-4 py-2">المبلغ</th>
                                <th className="px-4 py-2">تاريخ الدفع</th>
                                <th className="px-4 py-2">رقم الحوالة</th>
                                <th className="px-4 py-2">تاريخ الحوالة</th>
                                <th className="px-4 py-2">تاريخ القبول</th>
                            </tr>
                        </thead>
                        <tbody>
                            {opPayments.length > 0 ? (
                                opPayments.map(pay => {
                                    const relatedEng = engagements.find(e => e.ID_ENG === pay.ID_ENG);
                                    const isNotAccepted = !pay.DATE_ADMIS;
                                    const rowClasses = `border-b cursor-pointer ${
                                        selectedPaiId === pay.ID_PAI
                                            ? 'bg-blue-100 hover:bg-blue-200'
                                            : (isNotAccepted ? 'bg-red-50 hover:bg-red-100' : 'bg-white hover:bg-slate-50')
                                    }`;
                                    return (
                                    <tr key={pay.ID_PAI} className={rowClasses} onClick={() => setSelectedPaiId(pay.ID_PAI)}>
                                        <td className="px-4 py-2">{pay.ANNEE}/{pay.N_FPAI}</td>
                                        <td className="px-4 py-2">{relatedEng ? `${relatedEng.ANNEE}/${relatedEng.N_ENG}` : 'N/A'}</td>
                                        <td className="px-4 py-2">{pay.PIECE}</td>
                                        <td className="px-4 py-2">{formatCurrency(pay.M_PAI)}</td>
                                        <td className="px-4 py-2">{smartFormatDate(pay.DATE_PAI)}</td>
                                        <td className="px-4 py-2">{pay.N_MANDAT || '-'}</td>
                                        <td className="px-4 py-2">{smartFormatDate(pay.DATE_MANDAT)}</td>
                                        <td className="px-4 py-2">{smartFormatDate(pay.DATE_ADMIS)}</td>
                                    </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="text-center py-4 text-slate-500">لا توجد مدفوعات لهذه العملية بعد.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

             {/* Lots Table */}
             <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-700">الحصص (Lots)</h3>
                     <div className="flex items-center space-x-2 space-x-reverse">
                        <button onClick={() => onAdd('lot')} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">إضافة حصة</button>
                        <button onClick={() => selectedLotId && onEdit('lot', selectedLotId)} disabled={!selectedLotId} className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:bg-slate-300 disabled:cursor-not-allowed">تعديل</button>
                        <button onClick={() => selectedLotId && onDelete('lot', selectedLotId)} disabled={!selectedLotId} className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed">حذف</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-4 py-2">رقم الحصة</th>
                                <th className="px-4 py-2">الموضوع</th>
                                <th className="px-4 py-2">المستفيد</th>
                                <th className="px-4 py-2">المبلغ الأولي</th>
                                <th className="px-4 py-2">المبلغ النهائي</th>
                            </tr>
                        </thead>
                        <tbody>
                            {opLots.length > 0 ? (
                                opLots.map(lot => {
                                    const rowClasses = `border-b cursor-pointer ${
                                        selectedLotId === lot.ID_LOT 
                                            ? 'bg-blue-100 hover:bg-blue-200' 
                                            : 'bg-white hover:bg-slate-50'
                                    }`;
                                    return (
                                        <tr key={lot.ID_LOT} className={rowClasses} onClick={() => setSelectedLotId(lot.ID_LOT)}>
                                            <td className="px-4 py-2">{lot.N_LOT}</td>
                                            <td className="px-4 py-2">{lot.INT_LOT}</td>
                                            <td className="px-4 py-2">{lot.BEN_LOT || 'N/A'}</td>
                                            <td className="px-4 py-2">{formatCurrency(lot.M_INIT)}</td>
                                            <td className="px-4 py-2">{formatCurrency(lot.M_FIN)}</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-4 text-slate-500">لا توجد حصص لهذه العملية بعد.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

// --- Printable Components ---

const PrintableEngagementCard: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { engagement, operation, beneficiaryName, category, subCategory, relatedLotPieces, portfolio } = data;

    return (
        <div id="printable-content" className="bg-white font-sans text-black text-sm" dir="rtl" style={{ fontFamily: 'Tajawal, sans-serif' }}>
            <header className="mb-6 text-sm">
                <p className="font-bold text-center">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                <div className="flex justify-between items-start mt-2">
                    <div className="text-right">
                        <p>وزارة الأشغال العمومية و المنشآت القاعدية</p>
                        <p>مديرية الأشغال العمومية</p>
                        <p>لولاية غليزان</p>
                        <p>رمز الامر بالصرف : {portfolio?.ORD || 'N/A'}</p>
                    </div>
                </div>
            </header>

            <section className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-1 mb-4 text-base text-right">
                <p className="font-semibold">رقم بطاقة الالتزام:</p>
                <div className="flex justify-between items-center">
                    <p className="font-mono">{`${engagement.N_ENG}/${engagement.ANNEE}`}</p>
                    <p><span className="font-semibold">التاريخ:</span> {smartFormatDate(engagement?.DATE_ENG)}</p>
                </div>

                <p className="font-semibold">رمز محفظة البرنامج :</p>
                <p className="font-mono">{operation.POR}</p>

                <p className="font-semibold">رمز البرنامج :</p>
                <p className="font-mono">{operation.PROG}</p>

                <p className="font-semibold">رمز النشاط :</p>
                <p className="font-mono">{portfolio?.ACTION || operation.ACTION}</p>

                <p className="font-semibold">رمز النشاط الفرعي (عند الاقتضاء) :</p>
                <p className="font-mono">{operation.SACTION}</p>

                <p className="font-semibold">رمز البرنامج الفرعي :</p>
                <p className="font-mono">{operation.SPROG}</p>

                <p className="font-semibold">رقم العملية :</p>
                <p className="font-mono" dir="ltr">{operation.N_OP}</p>
                
                <p className="font-semibold">عنوان العملية :</p>
                <p>{operation.INT_OP}</p>
            </section>
            
            <h2 className="text-md font-bold text-right my-4">العنوان 3 : نفقات الاستثمار</h2>

            <table className="w-full text-sm text-center border-collapse border border-black text-black">
                <thead className="bg-gray-100">
                    <tr className="font-semibold">
                        <th className="border border-black p-2">الصنف/الصنف الفرعي</th>
                        <th className="border border-black p-2">رخص الالتزام المفتوحة / المعدلة</th>
                        <th className="border border-black p-2">مجموع الالتزامات المكتتبة</th>
                        <th className="border border-black p-2">الرصيد الاولي</th>
                        <th className="border border-black p-2">الالتزام المقترح</th>
                        <th className="border border-black p-2">الرصيد المتبقي</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border border-black p-2 text-right">
                           {category ? `الصنف: ${category.C_CAT} ${category.INT_CAT}` : ''}
                        </td>
                        <td className="border border-black p-2">{formatCurrency(engagement.AE_ENG)}</td>
                        <td className="border border-black p-2">{formatCurrency(engagement.TOTAL_ENG)}</td>
                        <td className="border border-black p-2">{formatCurrency(engagement.SOLDE_INIT)}</td>
                        <td className="border border-black p-2 font-bold">{formatCurrency(engagement.M_ENG)}</td>
                        <td className="border border-black p-2 font-bold">{formatCurrency(engagement.SOLDE_REL)}</td>
                    </tr>
                    {subCategory && (
                        <tr>
                            <td className="border border-black p-2 text-right">
                                {`الصنف الفرعي: ${subCategory.C_SCAT} ${subCategory.INT_SCAT}`}
                            </td>
                            <td className="border border-black p-2"></td>
                            <td className="border border-black p-2"></td>
                            <td className="border border-black p-2"></td>
                            <td className="border border-black p-2"></td>
                            <td className="border border-black p-2"></td>
                        </tr>
                    )}
                </tbody>
            </table>

            <section className="text-right text-base mt-6 space-y-2">
                <p><span className="font-bold">موضوع الالتزام:</span> {engagement.PIECE || engagement.OB_ENG || ''}</p>
                {relatedLotPieces && relatedLotPieces.length > 0 && relatedLotPieces.map((lot: LotPiece) => (
                    <p key={lot.ID_LOT_PIECE}>{`الحصة رقم: ${lot.N_LOT} ${lot.INT_LOT}`}</p>
                ))}
                <p><span className="font-bold">لفائدة:</span> {beneficiaryName}</p>
            </section>

            <footer className="mt-16 flex justify-between text-base">
                <div className="w-[48%] h-48 border border-black p-4 flex flex-col justify-between">
                    <p className="font-bold text-center">إطار مخصص للأمر بالصرف</p>
                    <div className="flex justify-between items-end">
                       <p>الختم</p>
                       <p>امضاء:</p>
                    </div>
                </div>
                <div className="w-[48%] h-48 border border-black p-4 flex flex-col">
                    <p className="font-bold text-center">إطار مخصص للمراقب الميزانياتي</p>
                    <div className="text-right mt-2 space-y-2">
                        <p>رقم التأشيرة: {engagement.N_VISA_CB || ''}</p>
                        <p>تاريخ التأشيرة: {smartFormatDate(engagement.DATE_VISA_CB) || ''}</p>
                    </div>
                    <div className="mt-auto flex justify-between items-end">
                       <p>الختم</p>
                       <p>إمضاء:</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const PrintablePaymentCard: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { payment, engagement, operation, beneficiary, category, subCategory, relatedLot } = data;

    const previousPayments = payment.AN_SOLDE || 0;
    const totalPayments = payment.TOTAL_PAI || 0;

    return (
        <div id="printable-content" className="bg-white font-serif text-black" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: '13px', lineHeight: '1.4' }}>
            {/* Header Section */}
            <header className="flex justify-between items-start mb-2">
                <div className="w-1/3 text-right space-y-2">
                    <div className="border border-black p-2">
                        <p>عمليات الميزانية</p>
                        <p>تحديد المسير</p>
                        <p>مديرية الأشغال العمومية</p>
                        <p>لولاية غليزان</p>
                    </div>
                    <table className="border-collapse border-black w-full">
                        <tbody>
                            <tr><td className="border border-black px-2 py-0.5 text-center">رقم بطاقة الالتزام الأولي</td></tr>
                            <tr><td className="border border-black px-2 py-0.5 text-center font-bold">{engagement ? `${engagement.N_ENG || '00'}/${engagement.ANNEE || '0000'}` : 'N/A'}</td></tr>
                        </tbody>
                    </table>
                </div>
                <div className="w-1/3 text-center">
                    <p className="font-bold">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                    <h1 className="text-lg font-bold mt-2 underline">بطاقة الدفع</h1>
                </div>
                <div className="w-1/3"></div>
            </header>

            {/* Operation and Card Numbers */}
            <div className="flex flex-col items-center my-2">
                <table className="border-collapse border border-black mb-2" style={{width: '250px'}}>
                    <tbody>
                        <tr><td className="border border-black px-2 py-0.5 text-center bg-gray-100 font-semibold">رقم البطاقة</td></tr>
                        <tr><td className="border border-black px-2 py-0.5 text-center font-bold">{payment.N_FPAI || '00'}/{payment.ANNEE || '0000'}</td></tr>
                    </tbody>
                </table>
                <table className="border-collapse border border-black" style={{ width: '400px' }}>
                    <tbody>
                        <tr><td className="border border-black px-2 py-0.5 text-center bg-gray-100 font-semibold">رقم العملية</td></tr>
                        <tr><td className="border border-black px-2 py-0.5 text-center font-bold font-mono" dir="ltr">{operation.N_OP}</td></tr>
                    </tbody>
                </table>
            </div>

            <section className="space-y-1 text-right mb-2">
                <p><span className="font-bold">عنوان العملية:</span> {operation.INT_OP}</p>
                <p><span className="font-bold">وضعية الأشغال رقم :</span> {payment.PIECE}</p>
                {relatedLot && <p><span className="font-bold">الحصة:</span> {`${relatedLot.N_LOT} - ${relatedLot.INT_LOT}`}</p>}
            </section>
            
            <section className="text-right mb-2">
                 <p><span className="font-bold">المستفيد:</span> {beneficiary.BEN}</p>
                 <p className="font-bold mt-1">هيكلة الدفع المقترح :</p>
            </section>

            <table className="w-full text-center border-collapse border border-black text-black mb-2">
                <thead className="bg-gray-100">
                    <tr className="font-semibold">
                        <th className="border border-black p-1 w-[50%]">تفصيل الهيكلة</th>
                        <th className="border border-black p-1 w-[25%]">المبلغ (دج)</th>
                        <th className="border border-black p-1 w-[25%]">الملاحظة</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border border-black p-1 text-right">
                            {category && <p>الصنف: {category.C_CAT} {category.INT_CAT}</p>}
                            {subCategory && <p>الصنف الفرعي : {subCategory.C_SCAT} {subCategory.INT_SCAT}</p>}
                        </td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(payment.M_PAI)}</td>
                        <td className="border border-black p-1">&nbsp;</td>
                    </tr>
                    <tr className="font-bold">
                         <td className="border border-black p-1 text-right">................ المجموع</td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(payment.M_PAI)}</td>
                        <td className="border border-black p-1">&nbsp;</td>
                    </tr>
                </tbody>
            </table>
            
            <table className="w-full text-center border-collapse border border-black text-black mb-2">
                <thead className="bg-gray-100">
                    <tr className="font-semibold">
                        <th className="border border-black p-1 w-1/4">الدفع السابق (دج)</th>
                        <th className="border border-black p-1 w-1/4">الدفع المقترح (دج)</th>
                        <th className="border border-black p-1 w-1/4">مجموع الدفع (دج)</th>
                        <th className="border border-black p-1 w-1/4">الملاحظة</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border border-black p-1 font-mono">{formatCurrency(previousPayments)}</td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(payment.M_PAI)}</td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(totalPayments)}</td>
                        <td className="border border-black p-1">&nbsp;</td>
                    </tr>
                </tbody>
            </table>
            
            <footer className="flex justify-between items-start mt-4">
                <div className="space-y-1 text-right">
                    <div className="border border-black p-1">
                        <p>الأمر رقم: ..................................................... في: .....................................................</p>
                    </div>
                     <div className="border border-black p-1">
                        <p>قبول المصاريف في : .....................................................</p>
                    </div>
                </div>
                <div className="text-center">
                    <p>غليزان في: .........................</p>
                    <p className="font-bold mt-1">المدير</p>
                </div>
            </footer>
        </div>
    );
};

const PrintablePaymentVoucher: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { 
        payment, engagement, operation, beneficiary, portfolio, 
        program, subCategory, category, amountInWords
    } = data;

    const totalDeductions = (payment.R_G || 0) + (payment.PENALITE || 0) + (payment.T_PERCU || 0) + (payment.REM_AV_F || 0) + (payment.REM_AV_AP || 0);

    return (
        <div id="printable-content" className="bg-white text-black p-2" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: '10px' }}>
            <header className="text-center mb-1">
                <p className="font-bold text-sm">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                <p className="text-xs">RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE</p>
                <p className="font-bold text-lg my-1">حوالة الدفع - <span className="text-base">ع 2، ع3، ع4، ع5 و ع6</span></p>
                <p className="text-xs">نفقات مقيدة في الميزانية العامة للدولة</p>
            </header>

            <div className="flex justify-between items-start text-xs">
                <div className="w-[38%] space-y-1">
                    <table className="w-full border-collapse border border-black text-center">
                        <thead>
                            <tr>
                                <th className="border border-black p-1 font-semibold">التسمية</th>
                                <th className="border border-black p-1 font-semibold">الرمز</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="border border-black p-1 text-right">وزارة الأشغال العمومية الري والمنشآت القاعدية</td>
                                <td className="border border-black p-1 font-mono">{operation.POR}</td>
                            </tr>
                            <tr>
                                <td className="border border-black p-1 text-right">منشآت القاعدية للطرق والطرق السيارة</td>
                                <td className="border border-black p-1 font-mono">{operation.PROG}</td>
                            </tr>
                            <tr>
                                <td className="border border-black p-1 text-right">تطوير المنشآت القاعدية للطرق والطرق السيارة</td>
                                <td className="border border-black p-1 font-mono">{operation.ACTION}</td>
                            </tr>
                             <tr>
                                <td className="border border-black p-1 text-right">&nbsp;</td>
                                <td className="border border-black p-1 font-mono">{operation.SACTION}</td>
                            </tr>
                        </tbody>
                    </table>
                     <table className="w-full border-collapse border border-black text-center mt-1">
                        <thead>
                            <tr>
                                <th className="border border-black p-1 font-semibold">تصنيف حسب النشاط</th>
                                <th className="border border-black p-1 font-semibold">الرمز</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td className="border border-black p-1 text-right">حافظة</td><td className="border border-black p-1 font-mono">{operation.POR}</td></tr>
                            <tr><td className="border border-black p-1 text-right">برنامج</td><td className="border border-black p-1 font-mono">{operation.PROG}</td></tr>
                            <tr><td className="border border-black p-1 text-right">النشاط</td><td className="border border-black p-1 font-mono">{operation.ACTION}</td></tr>
                            <tr><td className="border border-black p-1 text-right">نشاط فرعي</td><td className="border border-black p-1 font-mono">{operation.SACTION}</td></tr>
                        </tbody>
                    </table>
                </div>

                <div className="w-[60%] text-right space-y-0.5">
                    <p>وزارة الأشغال العمومية والمنشات القاعدية</p>
                    <p>مديرية الأشغال العمومية</p>
                    <p>لولاية غليزان</p>
                    <div className="grid grid-cols-[auto_1fr] gap-x-2 mt-1">
                        <span className="font-semibold">رمز الآمر بالصرف:</span><span>{portfolio?.ORD || '214.048.01'}</span>
                        <span className="font-semibold">التسيير:</span><span>{payment.ANNEE}</span>
                        <span className="font-semibold">رقم الحوالة:</span><span>{payment.N_MANDAT}</span>
                        <span className="font-semibold">تاريخ الحوالة:</span><span>{smartFormatDate(payment.DATE_MANDAT)}</span>
                        <span className="font-semibold">طريقة الدفع:</span><span>{payment.MOD_PAI}</span>
                        <span className="font-semibold">موضوع الدفع:</span><span>{payment.PIECE}</span>
                        <span className="font-semibold">تسمية العملية:</span><span className="leading-tight">{operation.INT_OP}</span>
                        <span className="font-semibold">رقم العملية القديم:</span><span>{operation.N_OPA}</span>
                        <span className="font-semibold">أحكام التدخل:</span><span>(T4, T5 et T6)</span>
                    </div>
                </div>
            </div>
            
            <div className="flex justify-between items-center text-xs my-1">
                <div className="w-[38%] border border-black p-1">
                    <p><span className="font-semibold">المحاسب الممضى :</span> أمين الخزينة لولاية غليزان</p>
                    <p><span className="font-semibold">رقم بيان التعريف المصرفي للخزينة :</span> 008 48001 5744448001 95</p>
                </div>
                <div className="w-[60%] text-right">
                    <p><span className="font-semibold">رقم العملية الج: </span><span className="font-mono" dir="ltr">{operation.N_OP}</span></p>
                </div>
            </div>

            <table className="w-full border-collapse border border-black text-xs text-center">
                <thead>
                    <tr className="font-semibold">
                        <th rowSpan={2} className="border border-black p-1 w-[18%]">التقييد الميزانياتي</th>
                        <th rowSpan={2} className="border border-black p-1 w-[8%]">المبلغ الخام</th>
                        <th colSpan={2} className="border border-black p-1">الاقتطاعات</th>
                        <th colSpan={3} className="border border-black p-1">تعيين المستفيد</th>
                        <th rowSpan={2} className="border border-black p-1 w-[9%]">مبلغ الدفع الاجمالي</th>
                        <th rowSpan={2} className="border border-black p-1 w-[7%]">ملاحظات</th>
                    </tr>
                    <tr className="font-semibold">
                        <th className="border border-black p-1 w-[7%]">مبلغ الاقتطاع</th>
                        <th className="border border-black p-1 w-[7%]">الحساب</th>
                        <th className="border border-black p-1 w-[12%]">المستفيد</th>
                        <th className="border border-black p-1 w-[12%]">حساب المستفيد</th>
                        <th className="border border-black p-1 w-[10%]">مرجع وثيقة الدفع</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border border-black p-1 text-right">
                            <p>{`رقم بطاقة الالتزام: ${engagement.N_ENG}/${engagement.ANNEE}`}</p>
                            <p>{`برنامج فرعي: ${operation.SPROG}`}</p>
                            <p>الصنف: {category?.C_CAT} {category?.INT_CAT}</p>
                            <p>الصنف الفرعي: {subCategory?.C_SCAT} {subCategory?.INT_SCAT}</p>
                        </td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(payment.M_PAI)}</td>
                        <td className="border border-black p-1 font-mono">{totalDeductions > 0 ? formatCurrency(totalDeductions) : ''}</td>
                        <td className="border border-black p-1"></td>
                        <td className="border border-black p-1">{beneficiary.BEN}</td>
                        <td className="border border-black p-1 font-mono">{beneficiary.N_COMPTE}</td>
                        <td className="border border-black p-1">{payment.PIECE}</td>
                        <td className="border border-black p-1 font-mono">{formatCurrency(payment.M_PAI)}</td>
                        <td className="border border-black p-1"></td>
                    </tr>
                </tbody>
            </table>
             <div className="border border-black p-1 my-1 text-xs">
                 <p><span className="font-semibold">أوقفت بمبلغ (بالحروف): </span> {amountInWords}</p>
            </div>
             <div className="flex justify-between items-start mt-1 text-xs">
                <div className="w-[58%] text-right space-y-2">
                    <p>تاريخ التسوية: ............................................</p>
                    <p className="font-semibold text-center mt-8">الأمر بالصرف</p>
                </div>
                <div className="w-[40%]">
                     <table className="w-full border-collapse border border-black">
                        <thead>
                            <tr><th colSpan={2} className="border border-black p-1 font-semibold bg-gray-100">إطار مخصص للمحاسب</th></tr>
                        </thead>
                        <tbody>
                            <tr><td className="border border-black p-1 text-right w-1/2">إجمالي مبلغ الدفع:</td><td className="border border-black p-1 w-1/2"></td></tr>
                            <tr><td className="border border-black p-1 text-right">الرفض:</td><td className="border border-black p-1"></td></tr>
                            <tr><td className="border border-black p-1 text-right">نفقة قابلة للدفع:</td><td className="border border-black p-1"></td></tr>
                            <tr><td className="border border-black p-1 text-right">اقتطاع المحاسب:</td><td className="border border-black p-1"></td></tr>
                            <tr><td className="border border-black p-1 text-right">إجمالي صافي الدفع:</td><td className="border border-black p-1"></td></tr>
                            <tr><td colSpan={2} className="border border-black p-1 h-10 align-bottom text-center">المحاسب العمومي الممضي</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


const PrintableMandat: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { payment, engagement, operation, beneficiary, portfolio, program, subProgram, action, subAction, subCategory, amountInWords } = data;
    return (
      <div className="p-4 text-xs" style={{ fontFamily: 'Amiri, serif' }}>
         <p>Mandate print page placeholder.</p>
      </div>
    );
};
const PrintableNotice: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { payment, operation, beneficiary, amountInWords } = data;
    return (
        <div id="printable-content" className="p-4 text-sm" style={{ fontFamily: 'Amiri, serif' }} dir="rtl">
            <header className="text-center mb-6">
                <p className="font-bold">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                <p>وزارة الأشغال العمومية</p>
                <p>مديرية الأشغال العمومية لولاية غليزان</p>
            </header>
            <h1 className="text-xl font-bold text-center underline my-8">إعـــــــلان بالدفـــــــع</h1>
            <section className="space-y-4 leading-loose">
                <p>
                    <strong>إلى السيد:</strong> {beneficiary?.BEN || 'اسم المستفيد'}
                </p>
                <p>
                    <strong>العنوان:</strong> {beneficiary?.ADRESSE || 'عنوان المستفيد'}
                </p>
                <p>
                    يشرفني أن أعلمكم بأن حوالة الدفع الخاصة بكم، المتعلقة بـ <strong>{payment?.PIECE}</strong>، ضمن عملية <strong>{operation?.INT_OP}</strong>، قد تم إرسالها إلى مصالح الخزينة العمومية لولاية غليزان قصد الدفع.
                </p>
                <p>
                    <strong>مبلغ الحوالة:</strong> {formatCurrency(payment?.M_PAI)} دج
                </p>
                <p>
                    <strong>(بالحروف):</strong> {amountInWords}
                </p>
                 <p>
                    <strong>رقم الحوالة:</strong> {payment?.N_MANDAT}
                </p>
                 <p>
                    <strong>تاريخ الحوالة:</strong> {smartFormatDate(payment?.DATE_MANDAT)}
                </p>
            </section>
            <footer className="mt-12 flex justify-end">
                <div className="text-center">
                    <p>غليزان في: .........................</p>
                    <p className="font-bold mt-4">المدير</p>
                </div>
            </footer>
      </div>
    );
};

const DottedLineRow: React.FC<{ label: string; value?: string | number | null; className?: string }> = ({ label, value, className = '' }) => (
    <div className={`flex items-baseline my-1 text-sm ${className}`}>
        <span>{label}</span>
        <span className="flex-grow border-b border-dotted border-black mx-2 transform -translate-y-1"></span>
        <span className="text-left font-mono" style={{ minWidth: '110px' }}>{value}</span>
    </div>
);

const PrintableCertificate: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { 
        payment, operation, beneficiary, 
        piece, relatedLot,
        finalContractAmount, allContractPayments
    } = data;
    
    const paymentAmountStr = formatCurrency(payment.M_PAI);
    const contractAmountStr = formatCurrency(finalContractAmount);
    const amountInWordsFinal = tafqit(payment.M_PAI);

    const totalDeductionsAndRepayments = 
        (payment.R_G || 0) + 
        (payment.T_PERCU || 0) + 
        (payment.PENALITE || 0) +
        (payment.REM_AV_F || 0) + 
        (payment.REM_AV_AP || 0);
    const remainingFromAmount = ((payment.TV_CUMULE || 0) + (payment.AV_F || 0) + (payment.AV_AP || 0)) - totalDeductionsAndRepayments;
    const totalPaidToDate = (payment.AN_SOLDE || 0) + (payment.M_PAI || 0);
    const totalPaidToDateStr = formatCurrency(totalPaidToDate);
    
    return (
        <div id="printable-content" className="bg-white text-black p-4" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: '13px', lineHeight: '1.6' }}>
            <header className="flex justify-between items-start mb-4">
                <div className="text-right">
                    <p>وزارة الأشغال العمومية و المنشآت القاعدية</p>
                    <p>مديرية الأشغال العمومية</p>
                    <p>لولاية غليزان</p>
                </div>
                <div className="text-center">
                    <p className="font-bold">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                    <p className="mt-2">السنة المالية : {payment.ANNEE || new Date().getFullYear()}</p>
                </div>
                 <div style={{width: '20%'}}></div> {/* Spacer */}
            </header>

            <h1 className="text-xl font-bold text-center underline my-4">
                شهادة الدفع
            </h1>
            <p className="text-center font-semibold text-base mb-4">
                <strong>عنوان العملية :</strong> {operation.INT_OP}
            </p>
            
            <div className="text-sm leading-relaxed">
                 <div className="flex justify-between">
                    <div className="w-[55%] space-y-1">
                        <p><strong>الأمر :</strong> 214.048.01</p>
                        <p><strong>المحفظة :</strong> {operation.POR}</p>
                        <p><strong>البرنامج:</strong> {operation.PROG}</p>
                        <p><strong>البرنامج فرعي:</strong> {operation.SPROG}</p>
                    </div>
                    <div className="w-[45%] space-y-1">
                        <p><strong>المستفيد :</strong> {beneficiary.BEN}</p>
                        <p><strong>عنوان المقاول :</strong> {beneficiary.ADRESSE}</p>
                        <p><strong>مبلغ الصفقة:</strong> <span className="font-mono">{contractAmountStr}</span></p>
                    </div>
                </div>
                <div className="mt-2">
                     <p><strong>موضوع الدفع :</strong> {piece.PIECE || ''}</p>
                </div>
                 <div className="mt-2">
                     <p><strong>مبلغ الدفع = </strong> <span className="font-bold font-mono">{paymentAmountStr}</span></p>
                </div>
                <div className="mt-2">
                    <p><strong>الحصة رقم:</strong> {relatedLot ? `${relatedLot.N_LOT} ${relatedLot.INT_LOT}` : ''}</p>
                </div>
            </div>

            <div className="border border-black mt-4">
                <h2 className="text-center font-bold p-1 border-b border-black text-sm">
                    شهادة صادرة عن الصناديق بجميع أنواعها للسنوات السابقة والحالية
                </h2>
                <div className="flex p-2">
                    <div className="w-[35%] pl-2">
                        <table className="w-full text-center border-collapse text-sm">
                            <thead>
                                <tr className="border-b-2 border-black">
                                    <th className="font-semibold p-1">السنة</th>
                                    <th className="font-semibold p-1">طبيعة الصندوق</th>
                                    <th className="font-semibold p-1">مبلغ الشهادة</th>
                                </tr>
                            </thead>
                            <tbody>
                               {allContractPayments && allContractPayments.length > 0 ? (
                                    allContractPayments.map((p: Pai) => (
                                        <tr key={p.ID_PAI}>
                                            <td>{p.ANNEE}</td>
                                            <td>خزينة</td>
                                            <td className="font-mono">{formatCurrency(p.M_PAI)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className='py-2'>لا توجد دفعات سابقة.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="w-[65%] pr-2 border-r border-black">
                        <DottedLineRow label="الأشغال المنتهية" value={formatCurrency(payment.TV_CUMULE)} />
                        <DottedLineRow label="الأشغال الغير المنتهية" value="" />
                        <DottedLineRow label="تسبيق الجزافي" value={formatCurrency(payment.AV_F)} />
                        <DottedLineRow label="تسبيق على التموين" value={formatCurrency(payment.AV_AP)} />
                        
                        <p className="font-bold my-1 text-center text-sm">اقتطاعات</p>
                        <DottedLineRow label="اقتطاع الضمان" value={formatCurrency(payment.R_G)} />
                        <DottedLineRow label="الدفع بالزيادة" value={formatCurrency(payment.T_PERCU)} />
                        <DottedLineRow label="عقوبة التأخير." value={formatCurrency(payment.PENALITE)} />
                        
                        <p className="font-bold my-1 text-center text-sm">تسديد التسبيقات</p>
                        <DottedLineRow label="تسبيق الجزافي" value={formatCurrency(payment.REM_AV_F)} />
                        <DottedLineRow label="تسبيق على التموين" value={formatCurrency(payment.REM_AV_AP)} />
                        <DottedLineRow label="المتبقي من" value={formatCurrency(remainingFromAmount)} />
                        
                        <DottedLineRow label="مجموع الدفوعات السابقة" value={formatCurrency(payment.AN_SOLDE)} />
                        <DottedLineRow label="الباقي للدفع" value={paymentAmountStr} />
                    </div>
                </div>
            </div>

            <div className="mt-4 flex justify-between items-start gap-4">
                <div className="w-[35%]">
                    <table className="border-collapse border border-black text-sm w-full">
                        <tbody>
                            <tr>
                                <td className="border border-black p-1 text-right">المجموع</td>
                                <td className="border border-black p-1 text-left font-mono">{formatCurrency(payment.AN_SOLDE)}</td>
                            </tr>
                            <tr>
                                <td className="border border-black p-1 text-right">مبلغ الشهادة الحالية</td>
                                <td className="border border-black p-1 text-left font-mono">{paymentAmountStr}</td>
                            </tr>
                            <tr>
                                <td className="border border-black p-1 text-right">المقاول تحصل سابقا على</td>
                                <td className="border border-black p-1 text-left font-mono">{formatCurrency(payment.AN_SOLDE)}</td>
                            </tr>
                            <tr>
                                <td className="border border-black p-1 text-right">مصاريف مستحقة الدفع تصل الى</td>
                                <td className="border border-black p-1 text-left font-mono">{totalPaidToDateStr}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className="w-[65%] text-sm text-right">
                    <p>
                        <strong>وقفت هذه الشاهدة بمبلغ:</strong> {amountInWordsFinal}
                    </p>
                </div>
            </div>
            
            <footer className="mt-8 flex justify-end">
                <div className="text-center text-sm w-1/3">
                    <p>غليزان في:</p>
                    <p className="font-bold mt-2">المدير</p>
                </div>
            </footer>
        </div>
    );
};

const PrintableJournal: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    const { payment, engagement, operation, portfolio, program, action, subAction } = data;
    return (
       <div className="p-4 text-xs" style={{ fontFamily: 'Amiri, serif' }}>
         <p>Journal print page placeholder.</p>
      </div>
    );
};


type ModalType = 'add-op' | 'edit-op' | 'delete-op' | 
                 'add-eng' | 'edit-eng' | 'delete-eng' |
                 'add-pai' | 'edit-pai' | 'delete-pai' |
                 'add-lot' | 'edit-lot' | 'delete-lot' |
                 'add-piece' | 'edit-piece' | 'delete-piece' |
                 'add-ben' | 'edit-ben' | 'delete-ben' |
                 'add-prog' | 'edit-prog' | 'delete-prog' |
                 'add-sprog' | 'edit-sprog' | 'delete-sprog' |
                 'add-cat' | 'edit-cat' | 'delete-cat' |
                 'add-scat' | 'edit-scat' | 'delete-scat' |
                 'add-por' | 'edit-por' | 'delete-por' |
                 'add-lotPiece' | 'edit-lotPiece' | 'delete-lotPiece' | null;

interface ModalState {
    type: ModalType;
    data?: any;
}

const App: React.FC = () => {
    const [view, setView] = useState<View>('home');
    const [selectedOpId, setSelectedOpId] = useState<number | null>(null);
    const [modal, setModal] = useState<ModalState>({ type: null });

    // --- State Management for App Data ---
    const [operations, setOperations] = useState<Op[]>(mockData.operations);
    const [engagements, setEngagements] = useState<Eng[]>(mockData.engagements);
    const [payments, setPayments] = useState<Pai[]>(mockData.payments);
    const [pieces, setPieces] = useState<Piece[]>(mockData.pieces);
    const [lots, setLots] = useState<Lot[]>(mockData.lots);
    const [beneficiaries, setBeneficiaries] = useState<Ben[]>(mockData.beneficiaries);
    const [lotPieces, setLotPieces] = useState<LotPiece[]>(mockData.lotPieces);
    const [programs, setPrograms] = useState<Prog[]>(mockData.programs);
    const [subPrograms, setSubPrograms] = useState<Sprog[]>(mockData.subPrograms);
    const [categories, setCategories] = useState<Cat[]>(mockData.categories);
    const [subCategories, setSubCategories] = useState<Scat[]>(mockData.subCategories);
    const [portfolios, setPortfolios] = useState<Por[]>(mockData.portfolios);
    const [ods, setOds] = useState<Ods[]>(mockData.ods);

    const handleSelectOperation = (id: number) => {
        setSelectedOpId(id);
        setView('operation');
    };

    const handleBackToDashboard = () => {
        setSelectedOpId(null);
        setView('dashboard');
    };
    
    const handleBackToHome = () => {
        setView('home');
    };
    
    const handleNavigate = (targetView: View) => {
        setView(targetView);
    }

    const handleOpenModal = (type: ModalType, data?: any) => {
        setModal({ type, data });
    };
    
    const handleCloseModal = () => {
        setModal({ type: null });
    };
    
    const prepareCertificateData = useCallback((paymentId: number) => {
        const payment = payments.find(p => p.ID_PAI === paymentId);
        if (!payment) { alert("لم يتم العثور على الدفعة."); return null; }

        const engagement = engagements.find(e => e.ID_ENG === payment.ID_ENG);
        if (!engagement) { alert("لم يتم العثور على الالتزام المرتبط."); return null; }

        const operation = operations.find(o => o.ID_OP === payment.ID_OP);
        if (!operation) { alert("لم يتم العثور على العملية المرتبطة."); return null; }
        
        const piece = pieces.find(p => p.PIECE === payment.PIECE);
        if (!piece) { alert("لم يتم العثور على وثيقة الدفع."); return null; }

        const beneficiary = beneficiaries.find(b => b.BEN === piece.BEN);
        if (!beneficiary) { alert("لم يتم العثور على المستفيد."); return null; }

        // Find the base contract piece from the engagement
        const engagementPiece = pieces.find(p => p.PIECE === engagement.PIECE);
        if (!engagementPiece) { alert("لم يتم العثور على وثيقة الالتزام."); return null; }

        let rootPiece = engagementPiece;
        // If the engagement piece is an amendment, find its original root piece
        if (engagementPiece.ID_PIECE_INIT) {
            const foundRoot = pieces.find(p => p.ID_PIECE === engagementPiece.ID_PIECE_INIT);
            if (foundRoot) rootPiece = foundRoot;
        }

        const amendments = pieces.filter(p => p.ID_PIECE_INIT === rootPiece.ID_PIECE && p.NAT_PIECE === 'ملحق');
        const finalContractAmount = (rootPiece.M_PIECE || 0) + amendments.reduce((sum, amend) => sum + (amend.M_PIECE || 0), 0);

        const contractPieces = [rootPiece, ...amendments];
        const contractPieceStrings = contractPieces.map(p => p.PIECE).filter(Boolean) as string[];
        const contractEngagements = engagements.filter(eng => eng.PIECE && contractPieceStrings.includes(eng.PIECE!));
        const contractEngagementIds = new Set(contractEngagements.map(eng => eng.ID_ENG));

        const parseDate = (dateStr: string | null | undefined): number => {
            if (!dateStr) return 0;
            try {
                const formatted = smartFormatDate(dateStr);
                const [day, month, year] = formatted.split('/').map(Number);
                return new Date(year, month - 1, day).getTime();
            } catch (e) {
                return 0;
            }
        };
        
        const allContractPayments = payments
            .filter(pay => pay.ID_ENG && contractEngagementIds.has(pay.ID_ENG))
            .sort((a, b) => parseDate(a.DATE_PAI) - parseDate(b.DATE_PAI));
        
        const currentPaymentIndex = allContractPayments.findIndex(p => p.ID_PAI === paymentId);
        const previousPaymentsList = currentPaymentIndex > -1 ? allContractPayments.slice(0, currentPaymentIndex) : [];

        const lotPiece = lotPieces.find(lp => lp.ID_PIECE === rootPiece.ID_PIECE);
        const relatedLot = lotPiece ? lots.find(l => l.N_LOT === lotPiece.N_LOT && l.ID_OP === operation.ID_OP) : null;
        
        return {
            payment,
            engagement,
            operation,
            beneficiary,
            piece,
            rootPiece,
            relatedLot,
            finalContractAmount,
            previousPaymentsForContract: payment.AN_SOLDE || 0,
            allContractPayments: previousPaymentsList
        };
    }, [payments, engagements, operations, pieces, beneficiaries, lots, lotPieces]);
    
const preparePaymentCardData = useCallback((paymentId: number) => {
    const payment = payments.find(p => p.ID_PAI === paymentId);
    if (!payment) { alert("لم يتم العثور على الدفعة."); return null; }

    const engagement = engagements.find(e => e.ID_ENG === payment.ID_ENG);
    if (!engagement) { alert("لم يتم العثور على الالتزام المرتبط."); return null; }

    const operation = operations.find(o => o.ID_OP === payment.ID_OP);
    if (!operation) { alert("لم يتم العثور على العملية المرتبطة."); return null; }
    
    const piece = pieces.find(p => p.PIECE === payment.PIECE);
    if (!piece) { alert("لم يتم العثور على الوثيقة المرتبطة."); return null; }
    
    const beneficiary = beneficiaries.find(b => b.BEN === piece.BEN);
    if (!beneficiary) { alert("لم يتم العثور على المستفيد المرتبط."); return null; }
    
    const category = categories.find(c => c.C_CAT === operation.C_CAT);
    if (!category) { alert("لم يتم العثور على الصنف المرتبط."); return null; }

    const subCategory = subCategories.find(sc => sc.C_SCAT === piece.C_SCAT);
    
    // Find related lot
    const engagementPiece = pieces.find(p => p.PIECE === engagement.PIECE);
    const lotPiece = engagementPiece ? lotPieces.find(lp => lp.ID_PIECE === engagementPiece.ID_PIECE) : null;
    const relatedLot = lotPiece ? lots.find(l => l.N_LOT === lotPiece.N_LOT && l.ID_OP === operation.ID_OP) : null;

    return {
        payment,
        engagement,
        operation,
        piece,
        beneficiary,
        category,
        subCategory,
        relatedLot
    };
}, [payments, engagements, operations, pieces, beneficiaries, categories, subCategories, lots, lotPieces]);

const preparePaymentVoucherData = useCallback((paymentId: number) => {
    const payment = payments.find(p => p.ID_PAI === paymentId);
    if (!payment) { alert("لم يتم العثور على الدفعة."); return null; }

    const engagement = engagements.find(e => e.ID_ENG === payment.ID_ENG);
    if (!engagement) { alert("لم يتم العثور على الالتزام المرتبط."); return null; }

    const operation = operations.find(o => o.ID_OP === payment.ID_OP);
    if (!operation) { alert("لم يتم العثور على العملية المرتبطة."); return null; }

    const piece = pieces.find(p => p.PIECE === payment.PIECE);
    if (!piece) { alert("لم يتم العثور على وثيقة الدفع."); return null; }
    
    const beneficiary = beneficiaries.find(b => b.BEN === piece.BEN);
    if (!beneficiary) { alert("لم يتم العثور على المستفيد."); return null; }
    
    const portfolio = portfolios.find(p => p.POR === operation.POR);
    const program = programs.find(p => p.PROG === operation.PROG);

    const category = categories.find(c => c.C_CAT === operation.C_CAT);
    const subCategory = subCategories.find(sc => sc.C_SCAT === piece.C_SCAT);
    
    const amountInWords = tafqit(payment.M_PAI);

    return {
        payment,
        engagement,
        operation,
        beneficiary,
        portfolio,
        program,
        category,
        subCategory,
        amountInWords,
    };
}, [payments, engagements, operations, pieces, beneficiaries, portfolios, programs, categories, subCategories]);
   
    const handlePrint = (docType: PrintDocType, id: number) => {
        let data: any;
        let ComponentToPrint: React.FC<any> | null = null;
        let printTitle = "طباعة";
        let extraStyles = "";

        if (docType === 'engagement') {
            const engagement = engagements.find(e => e.ID_ENG === id);
            if (!engagement) { alert('لم يتم العثور على الالتزام'); return; }
            const operation = operations.find(o => o.ID_OP === engagement.ID_OP);
            if (!operation) { alert('لم يتم العثور على العملية'); return; }

            const piece = pieces.find(p => p.PIECE === engagement.PIECE);
            const beneficiaryName = piece?.BEN || 'N/A';
            const category = categories.find(c => c.C_CAT === operation.C_CAT);
            const subCategory = subCategories.find(sc => sc.C_SCAT === piece?.C_SCAT);
            const relatedLotPieces = piece ? lotPieces.filter(lp => lp.ID_PIECE === piece.ID_PIECE) : [];
            const portfolio = portfolios.find(p => p.POR === operation.POR);

            const opEngagementsForAE = engagements.filter(e => e.ID_OP === operation.ID_OP && e.ANNEE === engagement.ANNEE);
            const engIndex = opEngagementsForAE.findIndex(e => e.ID_ENG === id);
            const totalEngagementsBefore = opEngagementsForAE.slice(0, engIndex).reduce((sum, e) => sum + (e.M_ENG || 0), 0);
            
            const AE_ENG = operation.AE_FIN;
            const SOLDE_INIT = (AE_ENG || 0) - totalEngagementsBefore;
            const SOLDE_REL = SOLDE_INIT - (engagement.M_ENG || 0);

            data = {
                engagement: { ...engagement, AE_ENG, TOTAL_ENG: totalEngagementsBefore, SOLDE_INIT, SOLDE_REL },
                operation, beneficiaryName, category, subCategory, relatedLotPieces, portfolio,
            };

            ComponentToPrint = PrintableEngagementCard;
            printTitle = "طباعة بطاقة الالتزام";
            extraStyles = "@page { size: A4; margin: 2cm; }";

        } else if (docType === 'payment_card') {
            data = preparePaymentCardData(id);
            ComponentToPrint = PrintablePaymentCard;
            printTitle = "طباعة بطاقة الدفع";
            extraStyles = `
                @page { size: A4; margin: 1cm; }
                body { font-family: 'Amiri', serif; }
            `;
        } else if (docType === 'certificate') {
            data = prepareCertificateData(id);
            ComponentToPrint = PrintableCertificate;
            printTitle = "طباعة شهادة الدفع";
            extraStyles = `@page { size: A4; margin: 1cm; } body { font-family: 'Amiri', serif; }`;
        } else if (docType === 'payment_voucher') {
            data = preparePaymentVoucherData(id);
            ComponentToPrint = PrintablePaymentVoucher;
            printTitle = "طباعة حوالة الدفع";
            extraStyles = `@page { size: A4; margin: 1.5cm; } body { font-family: 'Amiri', serif; }`;
        } else if (docType === 'notice') {
            const payment = payments.find(p => p.ID_PAI === id)
            const operation = operations.find(o => o.ID_OP === payment?.ID_OP);
            const piece = pieces.find(pc => pc.PIECE === payment?.PIECE);
            const beneficiary = beneficiaries.find(b => b.BEN === piece?.BEN);
            
            data = {
                payment,
                operation,
                beneficiary,
                amountInWords: tafqit(payment?.M_PAI)
            };
            ComponentToPrint = PrintableNotice;
            printTitle = "طباعة إعلان بالدفع";
            extraStyles = `@page { size: A5; margin: 1.5cm; } body { font-family: 'Amiri', serif; }`;
        } else {
            // Placeholder for other document types
            if (docType === 'mandate') ComponentToPrint = PrintableMandat;
            else if (docType === 'journal') ComponentToPrint = PrintableJournal;
        }

        if (!ComponentToPrint || !data) {
            alert('بيانات الطباعة غير متوفرة.');
            return;
        }
        
        const tempContainer = document.createElement('div');
        const root = ReactDOM.createRoot(tempContainer);
        root.render(React.createElement(ComponentToPrint, { data }));

        setTimeout(() => {
            const printContent = tempContainer.innerHTML;
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(`
                    <html>
                    <head>
                        <title>${printTitle}</title>
                        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
                        <link href="https://fonts.googleapis.com/css2?family=Amiri&display=swap" rel="stylesheet">
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            body { font-family: 'Tajawal', sans-serif; direction: rtl; }
                            ${extraStyles}
                        </style>
                        <script>
                            tailwind.config = {
                                theme: {
                                    extend: {
                                        fontFamily: {
                                            sans: ['Tajawal', 'sans-serif'],
                                            serif: ['Amiri', 'serif'],
                                        },
                                    },
                                },
                            }
                        </script>
                    </head>
                    <body>
                        ${printContent}
                    </body>
                    </html>
                `);
                printWindow.document.close();
                printWindow.focus();
                setTimeout(() => {
                    printWindow.print();
                    printWindow.close();
                }, 500);
            }
            root.unmount();
        }, 100);
    };

    const handleSave = (entity: EntityType, data: any) => {
        const newId = new Date().getTime(); // Simple unique ID generation

        switch (entity) {
            case 'op':
                if (data.ID_OP) {
                    setOperations(ops => ops.map(o => o.ID_OP === data.ID_OP ? { ...o, ...data } : o));
                } else {
                    setOperations(ops => [...ops, { ...data, ID_OP: newId }]);
                }
                break;
            case 'eng':
                 if (data.ID_ENG) {
                    setEngagements(engs => engs.map(e => e.ID_ENG === data.ID_ENG ? { ...e, ...data } : e));
                } else {
                    setEngagements(engs => [...engs, { ...data, ID_ENG: newId, ID_OP: selectedOpId }]);
                }
                break;
            case 'pai':
                if (data.ID_PAI) {
                    setPayments(pays => pays.map(p => p.ID_PAI === data.ID_PAI ? { ...p, ...data } : p));
                } else {
                    setPayments(pays => [...pays, { ...data, ID_PAI: newId, ID_OP: selectedOpId }]);
                }
                break;
            case 'lot':
                if (data.ID_LOT) {
                    setLots(lts => lts.map(l => l.ID_LOT === data.ID_LOT ? { ...l, ...data } : l));
                } else {
                    setLots(lts => [...lts, { ...data, ID_LOT: newId, ID_OP: data.ID_OP || selectedOpId }]);
                }
                break;
            case 'piece':
                 if (data.ID_PIECE) {
                    setPieces(ps => ps.map(p => p.ID_PIECE === data.ID_PIECE ? { ...p, ...data } : p));
                } else {
                    setPieces(ps => [...ps, { ...data, ID_PIECE: newId }]);
                }
                break;
            case 'ben':
                 if (data.ID_BEN) {
                    setBeneficiaries(bens => bens.map(b => b.ID_BEN === data.ID_BEN ? { ...b, ...data } : b));
                } else {
                    setBeneficiaries(bens => [...bens, { ...data, ID_BEN: newId }]);
                }
                break;
            case 'lotPiece':
                if (modal.data.ID_LOT_PIECE) { // Edit
                    setLotPieces(lps => lps.map(lp => lp.ID_LOT_PIECE === modal.data.ID_LOT_PIECE ? { ...lp, ...data } : lp));
                } else { // Add
                    setLotPieces(lps => [...lps, { ...data, ID_LOT_PIECE: newId }]);
                }
                break;
            case 'prog':
                if (data.ID_PROG) {
                    setPrograms(progs => progs.map(p => p.ID_PROG === data.ID_PROG ? { ...p, ...data } : p));
                } else {
                    setPrograms(progs => [...progs, { ...data, ID_PROG: newId }]);
                }
                break;
            case 'sprog':
                 if (data.ID_SPROG) {
                    setSubPrograms(sprogs => sprogs.map(sp => sp.ID_SPROG === data.ID_SPROG ? { ...sp, ...data } : sp));
                } else {
                    setSubPrograms(sprogs => [...sprogs, { ...data, ID_SPROG: newId }]);
                }
                break;
            case 'cat':
                if (data.ID_CAT) {
                    setCategories(cats => cats.map(c => c.ID_CAT === data.ID_CAT ? { ...c, ...data } : c));
                } else {
                    setCategories(cats => [...cats, { ...data, ID_CAT: newId }]);
                }
                break;
            case 'scat':
                if (data.ID_SCAT) {
                    setSubCategories(scats => scats.map(sc => sc.ID_SCAT === data.ID_SCAT ? { ...sc, ...data } : sc));
                } else {
                    setSubCategories(scats => [...scats, { ...data, ID_SCAT: newId }]);
                }
                break;
            case 'por':
                if (data.ID_POR) {
                    setPortfolios(pors => pors.map(p => p.ID_POR === data.ID_POR ? { ...p, ...data } : p));
                } else {
                    setPortfolios(pors => [...pors, { ...data, ID_POR: newId }]);
                }
                break;
            default:
                console.warn(`Unhandled save for entity type: ${entity}`);
        }
        handleCloseModal();
    };

    const handleDelete = () => {
        if (!modal.type || !modal.data) return;

        const entityType = modal.type.replace('delete-', '');
        const idToDelete = modal.data.id;

        switch (entityType) {
            case 'op':
                setOperations(ops => ops.filter(o => o.ID_OP !== idToDelete));
                break;
            case 'eng':
                setEngagements(engs => engs.filter(e => e.ID_ENG !== idToDelete));
                break;
            case 'pai':
                setPayments(pays => pays.filter(p => p.ID_PAI !== idToDelete));
                break;
            case 'lot':
                setLots(lts => lts.filter(l => l.ID_LOT !== idToDelete));
                break;
             case 'piece':
                setPieces(ps => ps.filter(p => p.ID_PIECE !== idToDelete));
                break;
             case 'ben':
                setBeneficiaries(bens => bens.filter(b => b.ID_BEN !== idToDelete));
                break;
            case 'lotPiece':
                setLotPieces(lps => lps.filter(lp => lp.ID_LOT_PIECE !== idToDelete));
                break;
            case 'prog':
                setPrograms(progs => progs.filter(p => p.ID_PROG !== idToDelete));
                break;
            case 'sprog':
                setSubPrograms(sprogs => sprogs.filter(sp => sp.ID_SPROG !== idToDelete));
                break;
            case 'cat':
                setCategories(cats => cats.filter(c => c.ID_CAT !== idToDelete));
                break;
            case 'scat':
                setSubCategories(scats => scats.filter(sc => sc.ID_SCAT !== idToDelete));
                break;
            case 'por':
                setPortfolios(pors => pors.filter(p => p.ID_POR !== idToDelete));
                break;
            default:
                console.warn(`Unhandled delete for entity type: ${entityType}`);
        }
        handleCloseModal();
    };
    
    const renderContent = () => {
        switch (view) {
            case 'home':
                return <HomePage onNavigate={handleNavigate} />;
            case 'dashboard':
                return <Dashboard 
                    operations={operations}
                    engagements={engagements}
                    payments={payments}
                    onSelectOperation={handleSelectOperation}
                    onAdd={() => handleOpenModal('add-op')}
                    onEdit={(id) => handleOpenModal('edit-op', operations.find(o => o.ID_OP === id))}
                    onDelete={(id) => handleOpenModal('delete-op', { id, entityName: `العملية ${operations.find(o => o.ID_OP === id)?.N_OP}` })}
                    onBackToHome={handleBackToHome}
                />;
            case 'operation':
                return <OperationDetails
                    opId={selectedOpId!}
                    operations={operations}
                    engagements={engagements}
                    payments={payments}
                    lots={lots}
                    pieces={pieces}
                    lotPieces={lotPieces}
                    onBack={handleBackToDashboard}
                    onAdd={(type) => handleOpenModal(`add-${type}` as ModalType)}
                    onEdit={(type, id) => {
                        let data;
                        if (type === 'eng') data = engagements.find(e => e.ID_ENG === id);
                        else if (type === 'pai') data = payments.find(p => p.ID_PAI === id);
                        else if (type === 'lot') data = lots.find(l => l.ID_LOT === id);
                        handleOpenModal(`edit-${type}` as ModalType, data);
                    }}
                    onDelete={(type, id) => {
                         let entityName = '';
                         if (type === 'eng') entityName = `الالتزام رقم ${engagements.find(e => e.ID_ENG === id)?.N_ENG}`;
                         else if (type === 'pai') entityName = `الدفعة رقم ${payments.find(p => p.ID_PAI === id)?.N_FPAI}`;
                         else if (type === 'lot') entityName = `الحصة رقم ${lots.find(l => l.ID_LOT === id)?.N_LOT}`;
                        handleOpenModal(`delete-${type}` as ModalType, { id, entityName });
                    }}
                    onPrint={handlePrint}
                 />;
            case 'documents':
                 return <DocumentsDashboard 
                    pieces={pieces}
                    operations={operations}
                    lots={lots}
                    lotPieces={lotPieces}
                    onAddPiece={(data) => handleOpenModal('add-piece', data)}
                    onEditPiece={(id) => handleOpenModal('edit-piece', pieces.find(p => p.ID_PIECE === id))}
                    onDeletePiece={(id) => handleOpenModal('delete-piece', { id, entityName: `الوثيقة ${pieces.find(p => p.ID_PIECE === id)?.PIECE}` })}
                    onAddLotPiece={(piece) => handleOpenModal('add-lotPiece', { piece })}
                    onEditLotPiece={(id) => handleOpenModal('edit-lotPiece', lotPieces.find(lp => lp.ID_LOT_PIECE === id))}
                    onDeleteLotPiece={(id) => handleOpenModal('delete-lotPiece', { id, entityName: `الحصة المربوطة ${lotPieces.find(lp => lp.ID_LOT_PIECE === id)?.N_LOT}` })}
                    onBackToHome={handleBackToHome}
                />;
            case 'beneficiaries':
                 return <BeneficiariesDashboard 
                    beneficiaries={beneficiaries}
                    onAdd={() => handleOpenModal('add-ben')}
                    onEdit={(id) => handleOpenModal('edit-ben', beneficiaries.find(b => b.ID_BEN === id))}
                    onDelete={(id) => handleOpenModal('delete-ben', { id, entityName: `المستفيد ${beneficiaries.find(b => b.ID_BEN === id)?.BEN}` })}
                    onBackToHome={handleBackToHome}
                />;
            case 'settings':
                 return <SettingsPage onNavigate={handleNavigate} onBackToHome={handleBackToHome} />;
            case 'settings-programs':
                return <ProgramsSettingsPage 
                    programs={programs}
                    subPrograms={subPrograms}
                    onAdd={(entity, data) => handleOpenModal(`add-${entity}` as ModalType, data)}
                    onEdit={(entity, id) => {
                        const data = entity === 'prog' ? programs.find(p => p.ID_PROG === id) : subPrograms.find(sp => sp.ID_SPROG === id);
                        handleOpenModal(`edit-${entity}` as ModalType, data);
                    }}
                    onDelete={(entity, id) => {
                        const entityName = entity === 'prog' ? `البرنامج ${programs.find(p => p.ID_PROG === id)?.PROG}` : `البرنامج الفرعي ${subPrograms.find(sp => sp.ID_SPROG === id)?.SPROG}`;
                        handleOpenModal(`delete-${entity}` as ModalType, { id, entityName });
                    }}
                    onBack={() => setView('settings')}
                />;
            case 'settings-categories':
                return <CategoriesSettingsPage 
                    categories={categories}
                    subCategories={subCategories}
                    onAdd={(entity, data) => handleOpenModal(`add-${entity}` as ModalType, data)}
                    onEdit={(entity, id) => {
                        const data = entity === 'cat' ? categories.find(c => c.ID_CAT === id) : subCategories.find(sc => sc.ID_SCAT === id);
                        handleOpenModal(`edit-${entity}` as ModalType, data);
                    }}
                    onDelete={(entity, id) => {
                        const entityName = entity === 'cat' ? `الصنف ${categories.find(c => c.ID_CAT === id)?.C_CAT}` : `الصنف الفرعي ${subCategories.find(sc => sc.ID_SCAT === id)?.C_SCAT}`;
                        handleOpenModal(`delete-${entity}` as ModalType, { id, entityName });
                    }}
                    onBack={() => setView('settings')}
                />;
            case 'settings-directorate':
                return <DirectorateSettingsPage 
                    portfolios={portfolios}
                    onAdd={(entity) => handleOpenModal(`add-${entity}` as ModalType)}
                    onEdit={(entity, id) => handleOpenModal(`edit-${entity}` as ModalType, portfolios.find(p => p.ID_POR === id))}
                    onDelete={(entity, id) => handleOpenModal(`delete-${entity}` as ModalType, { id, entityName: `المديرية ${portfolios.find(p => p.ID_POR === id)?.POR}` })}
                    onBack={() => setView('settings')}
                />;
            case 'financial-situation':
                 return <FinancialSituationPage
                    operations={operations}
                    payments={payments}
                    pieces={pieces}
                    engagements={engagements}
                    lotPieces={lotPieces}
                    lots={lots}
                    ods={ods}
                    onBackToHome={handleBackToHome}
                 />;
            default:
                return <HomePage onNavigate={handleNavigate} />;
        }
    };

    const getModalTitle = (): string => {
        if (!modal.type) return '';
        
        const titles: Record<string, string> = {
            'add-op': 'إضافة عملية جديدة',
            'edit-op': `تعديل العملية ${modal.data?.N_OP || ''}`,
            'delete-op': 'تأكيد الحذف',
            'add-eng': 'إضافة التزام جديد',
            'edit-eng': 'تعديل الالتزام',
            'delete-eng': 'تأكيد الحذف',
            'add-pai': 'إضافة دفعة جديدة',
            'edit-pai': 'تعديل الدفعة',
            'delete-pai': 'تأكيد الحذف',
            'add-lot': 'إضافة حصة جديدة',
            'edit-lot': 'تعديل الحصة',
            'delete-lot': 'تأكيد الحذف',
            'add-piece': 'إضافة وثيقة جديدة',
            'edit-piece': 'تعديل الوثيقة',
            'delete-piece': 'تأكيد الحذف',
            'add-ben': 'إضافة مستفيد جديد',
            'edit-ben': 'تعديل المستفيد',
            'delete-ben': 'تأكيد الحذف',
            'add-prog': 'إضافة برنامج جديد',
            'edit-prog': 'تعديل البرنامج',
            'delete-prog': 'تأكيد الحذف',
            'add-sprog': 'إضافة برنامج فرعي جديد',
            'edit-sprog': 'تعديل البرنامج الفرعي',
            'delete-sprog': 'تأكيد الحذف',
            'add-cat': 'إضافة صنف جديد',
            'edit-cat': 'تعديل الصنف',
            'delete-cat': 'تأكيد الحذف',
            'add-scat': 'إضافة صنف فرعي جديد',
            'edit-scat': 'تعديل الصنف الفرعي',
            'delete-scat': 'تأكيد الحذف',
            'add-por': 'إضافة مديرية جديدة',
            'edit-por': 'تعديل المديرية',
            'delete-por': 'تأكيد الحذف',
            'add-lotPiece': `ربط حصة بالوثيقة ${modal.data?.piece?.PIECE || ''}`,
            'edit-lotPiece': `تعديل ربط الحصة`,
            'delete-lotPiece': 'تأكيد الحذف',
        };
        
        return titles[modal.type] || 'نموذج';
    };

    const renderModalContent = () => {
        if (!modal.type) return null;

        if (modal.type.startsWith('delete-')) {
            return <DeleteConfirmation data={modal.data} onConfirm={handleDelete} onClose={handleCloseModal} />;
        }
        
        if (modal.type.includes('op')) {
            return <OperationForm onSave={(data) => handleSave('op', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} />;
        }

        if (modal.type.includes('eng')) {
            return <EngagementForm onSave={(data) => handleSave('eng', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} opId={selectedOpId!} pieces={pieces} engagements={engagements} />;
        }

        if (modal.type.includes('pai')) {
            return <PaymentForm onSave={(data) => handleSave('pai', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} opId={selectedOpId!} payments={payments} pieces={pieces} engagements={engagements} lotPieces={lotPieces} operation={operations.find(o => o.ID_OP === selectedOpId)} />;
        }
        
        if (modal.type.includes('lot')) {
            const initialDataWithOpId = { ...modal.data, ID_OP: modal.data?.ID_OP || selectedOpId };
            return <LotForm onSave={(data) => handleSave('lot', { ...initialDataWithOpId, ...data })} onClose={handleCloseModal} initialData={initialDataWithOpId} beneficiaries={beneficiaries} allLots={lots} operations={operations} />;
        }

        if (modal.type.includes('piece')) {
             return <PieceForm onSave={(data) => handleSave('piece', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} operations={operations} pieces={pieces} beneficiaries={beneficiaries} />;
        }
        
        if (modal.type.includes('ben')) {
             return <BeneficiaryForm onSave={(data) => handleSave('ben', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} />;
        }

        if (modal.type.includes('lotPiece')) {
            return <LotPieceForm onSave={(data) => handleSave('lotPiece', data)} onClose={handleCloseModal} piece={modal.data.piece} lots={lots} allLotPieces={lotPieces} initialData={modal.data} />;
        }
        
        if (modal.type.includes('prog')) {
            return <ProgramForm onSave={(data) => handleSave('prog', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} />;
        }

        if (modal.type.includes('sprog')) {
            return <SubProgramForm onSave={(data) => handleSave('sprog', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} programs={programs} />;
        }
        
        if (modal.type.includes('cat')) {
            return <CategoryForm onSave={(data) => handleSave('cat', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} />;
        }
        
        if (modal.type.includes('scat')) {
            return <SubCategoryForm onSave={(data) => handleSave('scat', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} categories={categories} />;
        }
        
        if (modal.type.includes('por')) {
            return <DirectorateForm onSave={(data) => handleSave('por', { ...modal.data, ...data })} onClose={handleCloseModal} initialData={modal.data} />;
        }
        
        return <PlaceholderForm entityName={modal.type} onSave={(data) => handleSave(modal.type as EntityType, data)} onClose={handleCloseModal} />;
    };


    return (
        <div className="bg-slate-100 min-h-screen font-sans" dir="rtl">
            <main className="container mx-auto p-4 md:p-8">
                {renderContent()}
            </main>
            <Modal isOpen={modal.type !== null} onClose={handleCloseModal} title={getModalTitle()}>
                {renderModalContent()}
            </Modal>
        </div>
    );
};

export default App;