import { useState } from 'react';
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    LogIn,
    Sparkles,
    CheckCircle2,
    Bot,
    ShieldCheck,
    MessageSquare,
    FileSearch
} from 'lucide-react';

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { z } from 'zod';

import authService, { getErrorMessage } from '../services/authService';

import '../components/chat/futuristic.css';
import './Login.css';

const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email address is required.')
        .email('Please enter a valid email address.'),

    password: z
        .string()
        .min(1, 'Password is required.')
});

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

function LoginPage() {

    const navigate = useNavigate();
    const location = useLocation();

    const registrationSuccess = location.state?.registrationSuccess;

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);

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

        const result = loginSchema.safeParse(formData);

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

            await authService.login({
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            navigate('/chat', {
                replace: true
            });

        } catch (err) {

            setServerError(
                getErrorMessage(
                    err,
                    'Login failed. Please check your credentials.'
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
                                Sign in to ask IT questions, share files and screenshots,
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

                    {/* Right: Login form */}
                    <div className="order-2 lg:order-2 w-full max-w-xl mx-auto lg:mx-0 lg:justify-self-end">

                        <div className="p-px rounded-3xl bg-gradient-to-br from-cyan-400/40 via-indigo-500/15 to-violet-500/40 shadow-[0_0_70px_rgba(99,102,241,0.18)]">

                            <div className="bg-[#070b17]/90 backdrop-blur-2xl rounded-[23px] p-6 sm:p-7">

                                <div className="mb-5">
                                    <h1 className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-tight">
                                        Welcome back
                                    </h1>
                                    <p className="text-sm text-slate-400 mt-1.5">
                                        Sign in to continue your chats with the AI Helpdesk.
                                    </p>
                                </div>

                                {registrationSuccess && (
                                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-3 mb-4">
                                        <CheckCircle2
                                            size={18}
                                            className="text-emerald-400 shrink-0"
                                        />
                                        <p className="text-sm text-emerald-300">
                                            Account created successfully. Please sign in.
                                        </p>
                                    </div>
                                )}

                                <form
                                    onSubmit={handleSubmit}
                                    noValidate
                                    className="space-y-4"
                                >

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
                                                placeholder="Enter your password"
                                                autoComplete="current-password"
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
                                                Signing In...
                                            </>
                                        ) : (
                                            <>
                                                <LogIn size={18} />
                                                Sign In
                                            </>
                                        )}
                                    </button>

                                </form>

                                <div className="mt-5 pt-4 border-t border-slate-700/40 text-center">
                                    <p className="text-sm text-slate-400">
                                        Don&apos;t have an account?{' '}
                                        <Link
                                            to="/register"
                                            className="font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                                        >
                                            Create Account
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

export default LoginPage;