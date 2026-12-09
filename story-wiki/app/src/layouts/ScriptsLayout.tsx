import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/wiki/Navbar';
import { ScriptSidebar, MobileScriptDrawer } from '@/components/scripts/ScriptSidebar';

export default function ScriptsLayout() {
  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-14 min-h-0 lg:overflow-hidden">
        <ScriptSidebar />
        <main className="flex flex-1 flex-col min-w-0 min-h-0 lg:overflow-y-auto">
          <MobileScriptDrawer />
          <Outlet />
        </main>
      </div>
    </div>
  );
}