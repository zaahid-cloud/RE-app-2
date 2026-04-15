import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-zinc-50">
      <Card className="w-[400px] shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Zap className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">VUSA Energy</CardTitle>
          <CardDescription>Renewable Energy Portfolio Management</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleLogin} className="w-full bg-emerald-600 hover:bg-emerald-700">
            Sign in with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
