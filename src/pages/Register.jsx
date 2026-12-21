import { useState } from 'react';
import {
    Eye,
    EyeOff,
    UserPlus,
    Mail,
    Lock,
    User,
    Sparkles,
    CheckCircle2,
    XCircle,
    Bot,
    ShieldCheck,
    MessageSquare,
    FileSearch
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import authService, { getErrorMessage } from '../services/authService';

import '../components/chat/futuristic.css';
import './Register.css';

const registerSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, 'Full name must contain at least 2 characters.')
        .max(100, 'Full name cannot exceed 100 characters.')
        .regex(/^[A-Za-z\s.'-]+$/, 'Full name can contain only letters, spaces, apostrophes, periods, and hyphens.'),

    email: z
        .string()
        .trim()
        .min(1, 'Email address is required.')
        .email('Please enter a valid email address.'),

    password: z
        .string()
        .min(8, 'Password must be at least 8 characters.')
        .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
        .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
        .regex(/[0-9]/, 'Password must include at least one number.')
        .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character.'),

    confirmPassword: z
        .string()
        .min(1, 'Please confirm your password.')
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: 'Passwords do not match.',
        path: ['confirmPassword']
    }
);

const getPasswordStrength = (password) => {
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    };

    const score = Object.values(checks).filter(Boolean).length;

    let label;
    let barClass;
    let textClass;

    if (score <= 1) {
        label = 'Very weak';
        barClass = 'bg-rose-500';
        textClass = 'text-rose-400';
    } else if (score === 2) {
        label = 'Weak';
        barClass = 'bg-orange-500';
        textClass = 'text-orange-400';
    } else if (score === 3) {
        label = 'Fair';
        barClass = 'bg-amber-400';
        textClass = 'text-amber-300';
    } else if (score === 4) {
        label = 'Good';
        barClass = 'bg-cyan-400';
        textClass = 'text-cyan-300';
    } else {
        label = 'Strong';
        barClass = 'bg-emerald-400';
        textClass = 'text-emerald-300';
    }

    return { checks, score, label, barClass, textClass };
};

const PASSWORD_RULES = [
    { key: 'length', label: 'At least 8 characters' },
    { key: 'uppercase', label: 'One uppercase letter (A-Z)' },
    { key: 'lowercase', label: 'One lowercase letter (a-z)' },
    { key: 'number', label: 'One number (0-9)' },
    { key: 'special', label: 'One special character (!@#$...)' }
];

const HIGHLIGHTS = [
    {
        icon: Bot,
        title: 'Instant IT support',
        description: 'Ask technical and IT questions in plain language and get clear, step-by-step answers.'
    },
    {
        icon: FileSearch,
        title: 'Files and screenshots',
        description: 'Attach PDFs, Excel sheets or error screenshots and get help based on their content.'
    },
    {
        icon: MessageSquare,
        title: 'Saved conversations',
        description: 'Return to earlier chats and continue right where you left off.'
    },
    {
        icon: ShieldCheck,
        title: 'Raise IT tickets',
        description: 'Raise a ticket to IT support right from the chat when you need more help.'
    }
];

function RegisterPage() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);

    const passwordStrength = getPasswordStrength(formData.password);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: ''
        }));

        setServerError('');
    };

    const validateForm = () => {

        const result = registerSchema.safeParse(formData);

        if (!result.success) {

            const fieldErrors = {};

            result.error.issues.forEach((issue) => {
                const field = issue.path[0];

                if (field && !fieldErrors[field]) {
                    fieldErrors[field] = issue.message;
                }
            });

            setErrors(fieldErrors);

            return false;
        }

        setErrors({});

        return true;
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setServerError('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {

            await authService.register({
                fullName: formData.fullName.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            navigate('/login', {
                replace: true,
                state: {
                    registrationSuccess: true
                }
            });

        } catch (err) {

            setServerError(
                getErrorMessage(
                    err,
                    'Registration failed. Please try again.'
                )
            );

        } finally {

            setLoading(false);

        }
    };

    const inputClass = (field, hasToggle = false) => `
        w-full bg-[#03060f]/70
        border ${errors[field] ? 'border-rose-500/70' : 'border-slate-700/70'}
        rounded-xl py-2.5 pl-11 ${hasToggle ? 'pr-12' : 'pr-4'}
        text-sm text-slate-100
        placeholder-slate-500
        outline-none
        transition-all duration-200
        focus:border-cyan-400
        focus:shadow-[0_0_0_3px_rgba(34,211,238,0.15),0_0_20px_rgba(34,211,238,0.15)]
        disabled:opacity-60
    `;

    const renderFieldError = (field) => {

        if (!errors[field]) return null;

        return (
            <p className="text-xs text-rose-400 mt-1" role="alert">
                {errors[field]}
            </p>
        );
    };

    return (

        <div className="fx-root fx-bg min-h-screen lg:h-screen relative overflow-x-hidden lg:overflow-hidden px-4 py-4 sm:px-6 lg:px-10 flex items-center">

            <div className="relative mx-auto w-full max-w-6xl">
                <div className="grid w-full grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">

                    {/* Left: Branding / product info */}
                    <div className="order-1 lg:order-1 w-full max-w-xl mx-auto lg:mx-0">

                        <div className="text-center lg:text-left">

                            <div className="flex justify-center lg:justify-start mb-6">
                                <div className="bg-white rounded-2xl px-5 py-3 shadow-[0_0_32px_rgba(34,211,238,0.18)]">
                                    <img
                                        src="/miracle-logo-light.png"
                                        alt="Miracle Software Systems Logo"
                                        className="h-12 sm:h-14 w-auto max-w-full object-contain block"
                                    />
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 mb-5">
                                <Sparkles size={15} className="text-cyan-300" />
                                <span className="fx-mono text-[11px] font-medium tracking-[0.2em] uppercase text-cyan-200">
                                    Miracle AI Helpdesk
                                </span>
                            </div>

                            <h2 className="text-3xl sm:text-4xl xl:text-5xl font-semibold tracking-tight text-slate-50 leading-tight">
                                Fast answers for IT issues,
                                <span className="block text-cyan-300 mt-1">and everyday work.</span>
                            </h2>

                            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-7 max-w-xl mx-auto lg:mx-0">
                                Create your account to ask IT questions, share files and screenshots,
                                and get quick help from the AI Helpdesk and Personal Assistant.
                            </p>

                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {HIGHLIGHTS.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.title}
                                            className="flex items-start gap-3 rounded-2xl border border-slate-700/40 bg-[#0a1020]/45 px-4 py-3 backdrop-blur-sm"
                                        >
                                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-300">
                                                <Icon size={18} />
                                            </div>

                                            <div className="text-left">
                                                <p className="text-sm font-medium text-slate-100">
                                                    {item.title}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400 leading-5">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="hidden lg:flex items-center gap-2 mt-6">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                                <p className="text-xs text-slate-500">
                                    Miracle Software Systems | AI Helpdesk and Personal Assistant
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* Right: Registration form */}
                    <div className="order-2 lg:order-2 w-full max-w-xl mx-auto lg:mx-0 lg:justify-self-end">

                        <div className="p-px rounded-3xl bg-gradient-to-br from-cyan-400/40 via-indigo-500/15 to-violet-500/40 shadow-[0_0_70px_rgba(99,102,241,0.18)]">

                            <div className="bg-[#070b17]/90 backdrop-blur-2xl rounded-[23px] p-6 sm:p-7">

                                <div className="mb-5">
                                    <h1 className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-tight">
                                        Create your account
                                    </h1>
                                    <p className="text-sm text-slate-400 mt-1.5">
                                        Register to start chatting with the AI Helpdesk.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} noValidate className="space-y-4">

                                    <div>
                                        <label
                                            htmlFor="fullName"
                                            className="block text-sm font-medium text-slate-200 mb-1.5"
                                        >
                                            Full Name
                                        </label>

                                        <div className="relative">
                                            <User
                                                size={18}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="fullName"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                                type="text"
                                                autoComplete="name"
                                                disabled={loading}
                                                className={inputClass('fullName')}
                                                aria-invalid={Boolean(errors.fullName)}
                                            />
                                        </div>

                                        {renderFieldError('fullName')}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-slate-200 mb-1.5"
                                        >
                                            Email Address
                                        </label>

                                        <div className="relative">
                                            <Mail
                                                size={18}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="you@example.com"
                                                type="email"
                                                autoComplete="email"
                                                disabled={loading}
                                                className={inputClass('email')}
                                                aria-invalid={Boolean(errors.email)}
                                            />
                                        </div>

                                        {renderFieldError('email')}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="block text-sm font-medium text-slate-200 mb-1.5"
                                        >
                                            Password
                                        </label>

                                        <div className="relative">
                                            <Lock
                                                size={18}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="Create a strong password"
                                                autoComplete="new-password"
                                                disabled={loading}
                                                className={inputClass('password', true)}
                                                aria-invalid={Boolean(errors.password)}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-300 transition-colors"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />
                                                }
                                            </button>
                                        </div>

                                        {renderFieldError('password')}

                                        {formData.password && (
                                            <div className="mt-2 rounded-xl border border-slate-700/50 bg-[#03060f]/40 px-3 py-2.5">
                                                <div className="flex items-center justify-between gap-3 mb-2">
                                                    <p className="text-xs text-slate-400">Password strength</p>
                                                    <p className={`text-xs font-medium ${passwordStrength.textClass}`}>
                                                        {passwordStrength.label}
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-5 gap-1.5">
                                                    {[0, 1, 2, 3, 4].map((index) => (
                                                        <span
                                                            key={index}
                                                            className={`h-1.5 rounded-full transition-colors ${
                                                                index < passwordStrength.score
                                                                    ? passwordStrength.barClass
                                                                    : 'bg-slate-700/80'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>

                                                <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                                                    {PASSWORD_RULES.map((rule) => {
                                                        const passed = passwordStrength.checks[rule.key];

                                                        return (
                                                            <li
                                                                key={rule.key}
                                                                className={`flex items-center gap-2 text-[11px] ${
                                                                    passed ? 'text-emerald-300' : 'text-slate-400'
                                                                }`}
                                                            >
                                                                {passed
                                                                    ? <CheckCircle2 size={13} className="shrink-0" />
                                                                    : <XCircle size={13} className="shrink-0 text-slate-500" />
                                                                }
                                                                <span>{rule.label}</span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="confirmPassword"
                                            className="block text-sm font-medium text-slate-200 mb-1.5"
                                        >
                                            Confirm Password
                                        </label>

                                        <div className="relative">
                                            <Lock
                                                size={18}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                placeholder="Re-enter your password"
                                                autoComplete="new-password"
                                                disabled={loading}
                                                className={inputClass('confirmPassword', true)}
                                                aria-invalid={Boolean(errors.confirmPassword)}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-300 transition-colors"
                                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showConfirmPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />
                                                }
                                            </button>
                                        </div>

                                        {renderFieldError('confirmPassword')}
                                    </div>

                                    {serverError && (
                                        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
                                            <p className="text-sm text-rose-300" role="alert">
                                                {serverError}
                                            </p>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="fx-accent fx-accent-glow w-full flex items-center justify-center gap-2 rounded-xl py-3 text-white text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus size={18} />
                                                Create Account
                                            </>
                                        )}
                                    </button>

                                </form>

                                <div className="mt-5 pt-4 border-t border-slate-700/40 text-center">
                                    <p className="text-sm text-slate-400">
                                        Already have an account?{' '}
                                        <Link
                                            to="/login"
                                            className="font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                                        >
                                            Sign In
                                        </Link>
                                    </p>
                                </div>

                            </div>
                        </div>

                    </div>

                </div>
            </div>

        </div>
    );
}

export default RegisterPage;