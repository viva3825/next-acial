'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
    name: string;
    href: string;
    icon: string;
}

const navItems: NavItem[] = [
    { name: 'ダッシュボード', href: '/dashboard', icon: '📊' },
    { name: '習慣管理', href: '/habits', icon: '🎯' },
    { name: 'レコメンド', href: '/recommendations', icon: '💡' },
    { name: '統計', href: '/stats', icon: '📈' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
            window.location.href = '/';
        } catch (error) {
            console.error('ログアウトエラー:', error);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-900 text-white">
            {/* ヘッダー */}
            <div className="p-6 border-b border-gray-700">
                <h1 className="text-2xl font-bold">習慣トラッカー</h1>
                {user && (
                    <p className="text-sm text-gray-400 mt-2">{user.username}</p>
                )}
            </div>

            {/* ナビゲーション */}
            <nav className="flex-1 p-4">
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive
                                            ? 'bg-blue-600 text-white'
                                            : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                        }`}
                                >
                                    <span className="text-2xl">{item.icon}</span>
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* フッター */}
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white transition"
                >
                    ログアウト
                </button>
            </div>
        </div>
    );
}
