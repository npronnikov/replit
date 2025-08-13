import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { Bell, Plus, ChevronDown, ListTodo } from "lucide-react";

export function Header() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const navItems = [
    { path: "/", label: "Задачи", active: location === "/" || location === "/kanban" },
    { path: "/team", label: "Команда", active: location.startsWith("/team") },
    { path: "/analytics", label: "Аналитика", active: location.startsWith("/analytics") },
    { path: "/settings", label: "Настройки", active: location.startsWith("/settings") },
  ];

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 flex items-center">
              <ListTodo className="text-primary text-2xl mr-3" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">TaskFlow Pro</span>
            </div>
            
            {/* Navigation */}
            <nav className="hidden md:flex space-x-6 ml-8">
              {navItems.map((item) => (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className={`pb-4 -mb-px border-b-2 transition-colors ${
                    item.active
                      ? "text-primary font-medium border-primary"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                  data-testid={`nav-link-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              data-testid="notifications-button"
            >
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                3
              </Badge>
            </Button>

            {/* Quick Add Task */}
            <Button
              className="bg-primary hover:bg-primary/90 text-white font-medium"
              data-testid="add-task-button"
            >
              <Plus className="h-4 w-4 mr-2" />
              Новая задача
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300"
                  data-testid="user-menu-trigger"
                >
                  <Avatar className="h-8 w-8 bg-primary">
                    <AvatarFallback className="text-white text-sm font-medium">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:block font-medium">{user.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                    <Badge variant="secondary" className="w-fit text-xs">
                      {user.role}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="profile-menu-item">
                  Профиль
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="settings-menu-item">
                  Настройки
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={logout}
                  data-testid="logout-menu-item"
                  className="text-red-600 dark:text-red-400"
                >
                  Выход
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
