// CarePoint mark: a clinic cross with a coral "point" in its corner.
export function LogoMark({ size = 32 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="logo-mark">
            <rect width="32" height="32" rx="8" fill="#2747A8" />
            <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#FFFFFF" />
            <circle cx="25" cy="25" r="4" fill="#F0705A" stroke="#2747A8" strokeWidth="2" />
        </svg>
    );
}

export default function Logo({ size = 32, subtitle }) {
    return (
        <span className="logo">
            <LogoMark size={size} />
            <span className="logo-text">
                <span className="logo-name">CarePoint</span>
                {subtitle && <span className="logo-subtitle">{subtitle}</span>}
            </span>
        </span>
    );
}
