import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';
import { UserNav } from '@/components/auth/user-nav';

export function PageHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex gap-6 md:gap-10">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
            <p className="hidden text-sm text-muted-foreground md:block">Track Smart. Spend Smarter.</p>
            <ThemeToggle />
            <UserNav />
        </div>
      </div>
    </header>
  );
}
