import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, FileSpreadsheet, FileText } from 'lucide-react';
import { useProjects } from '@/hooks/useFirebase';

export default function Reports() {
  const { projects } = useProjects();

  const exportToCSV = () => {
    const headers = ['Name', 'MW', 'Technology', 'Phase', 'Country'];
    const rows = projects.map(p => [p.name, p.capacityMW, p.technology, p.currentPhase, p.country]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "vusa_energy_portfolio.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Reports & Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileDown className="h-5 w-5 text-emerald-600" />
              Portfolio Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-500">Generate a comprehensive PDF summary of your entire project pipeline.</p>
            <Button variant="outline" className="w-full">Download PDF</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-blue-600" />
              Data Export
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-500">Export all project data to a CSV file for external analysis.</p>
            <Button onClick={exportToCSV} variant="outline" className="w-full">Export CSV</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              Regulatory Audit
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-500">Review all gate statuses and expiry dates across the portfolio.</p>
            <Button variant="outline" className="w-full">Generate Audit</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
