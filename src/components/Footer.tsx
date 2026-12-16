
import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
    FaArrowRight,
    FaFacebookF,
    FaInstagram,
    FaEnvelope,
    FaMapMarkerAlt,
    FaHeart,
} from "react-icons/fa";
import logo from "@/assets/NavLogo.png";

const exploreLinks = [
    { label: "Home", href: "/" },
    { label: "Browse Pizzas", href: "/menu" },
    { label: "My Cart", href: "/cart" },
    { label: "My Orders", href: "/orders" },
];

const vendorLinks = [
    { label: "Become a Seller", href: "/vendor/register" },
    { label: "Seller Dashboard", href: "/vendor/dashboard" },
    { label: "Manage Products", href: "/vendor/products" },
    { label: "Seller Support", href: "/contact" },
];

const supportLinks = [
    { label: "Contact Us", href: "/contact" },
    { label: "FAQs", href: "/faq" },
    { label: "Delivery Information", href: "/delivery" },
];

const legalLinks = [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund Policy", href: "/refund-policy" },
];

const Footer = () => {
    return (
        <footer className="mt-auto border-t border-border bg-card text-foreground">
            <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-12">

                {/* Main Footer */}
                <div className="grid grid-cols-1 items-start gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">

                    {/* Brand Section */}
                    <div className="space-y-5 lg:col-span-4 lg:pr-10">
                        <Link
                            href="/"
                            aria-label="FoodHub home"
                            className="-mt-3 inline-flex items-center transition-opacity hover:opacity-80"
                        >
                            <Image
                                src={logo}
                                alt="FoodHub Logo"
                                width={200}
                                height={70}
                                priority
                                className="h-auto w-44 object-contain object-left sm:w-48"
                            />
                        </Link>

                        <p className="max-w-sm text-sm leading-7 text-muted">
                            Good food. Great moments. Discover delicious
                            pizzas from local sellers, order your favorites,
                            and turn your passion for pizza into a business
                            with FoodHub.
                        </p>

                        {/* Call to Action */}
                        <div className="rounded-2xl border border-border bg-background p-5 transition-colors duration-300">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <FaHeart size={17} />
                            </div>

                            <h3 className="text-lg font-bold tracking-tight text-heading">
                                Your next slice awaits!
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-muted">
                                Find your favorite pizza and make every
                                bite count.
                            </p>

                            <Link
                                href="/menu"
                                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                            >
                                Explore Pizzas
                                <FaArrowRight size={13} />
                            </Link>
                        </div>
                    </div>

                    {/* Explore */}
                    <div className="lg:col-span-2">
                        <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-heading">
                            Explore
                        </h3>

                        <ul className="space-y-4">
                            {exploreLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex text-sm text-muted transition-all duration-200 hover:translate-x-1 hover:text-primary"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Vendors */}
                    <div className="lg:col-span-2">
                        <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-heading">
                            For Vendors
                        </h3>

                        <ul className="space-y-4">
                            {vendorLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex text-sm text-muted transition-all duration-200 hover:translate-x-1 hover:text-primary"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div className="lg:col-span-2">
                        <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-heading">
                            Support
                        </h3>

                        <ul className="space-y-4">
                            {supportLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex text-sm text-muted transition-all duration-200 hover:translate-x-1 hover:text-primary"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal */}
                    <div className="sm:col-span-2 lg:col-span-2">
                        <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-heading">
                            Legal
                        </h3>

                        <ul className="space-y-4">
                            {legalLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex text-sm text-muted transition-all duration-200 hover:translate-x-1 hover:text-primary"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Contact & Social Links */}
                <div className="mt-12 flex flex-col gap-6 rounded-2xl border border-border bg-background p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
                        <a
                            href="mailto:support@foodhub.com"
                            className="inline-flex items-center gap-3 text-sm text-muted transition-colors hover:text-primary"
                        >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm ring-1 ring-border">
                                <FaEnvelope size={15} />
                            </span>
                            support@foodhub.com
                        </a>

                        <div className="inline-flex items-center gap-3 text-sm text-muted">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm ring-1 ring-border">
                                <FaMapMarkerAlt size={15} />
                            </span>
                            Food lovers, everywhere
                        </div>
                    </div>

                    {/* Social Media - Coming Soon */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-label="Facebook coming soon"
                            title="Coming soon"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <FaFacebookF size={16} />
                        </button>

                        <button
                            type="button"
                            aria-label="Instagram coming soon"
                            title="Coming soon"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <FaInstagram size={17} />
                        </button>

                        <button
                            type="button"
                            aria-label="Email coming soon"
                            title="Coming soon"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <FaEnvelope size={16} />
                        </button>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
                    <p className="text-xs leading-5 text-muted">
                        © {new Date().getFullYear()} FoodHub. All rights reserved.
                    </p>

                    <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                        Made with
                        <FaHeart size={12} className="text-primary" />
                        for pizza lovers.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
