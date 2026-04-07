"use client";

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Company {
  id: string;
  name: string;
  category?: string;
  location?: string;
  salaryRangeLpa?: string;
  domainTechStack?: string;
  careersWebsite?: string;
  tier?: string;
}

interface ScrapedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  applyUrl: string;
  description: string;
  scrapedAt: string;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrapingId, setScrapingId] = useState<string | null>(null);
  const [companyJobs, setCompanyJobs] = useState<Record<string, ScrapedJob[]>>({});
  const [targetRoles, setTargetRoles] = useState("React, Node.js, MERN");

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies');
      setCompanies(res.data);
    } catch (error) {
      console.error('Failed to fetch companies', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyJobs = async (companyId: string) => {
    try {
      const res = await api.get(`/companies/${companyId}/jobs`);
      setCompanyJobs(prev => ({ ...prev, [companyId]: res.data }));
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    }
  };

  const handleScrape = async (companyId: string) => {
    if (!targetRoles) return alert('Enter target roles first');
    
    setScrapingId(companyId);
    try {
      const rolesArray = targetRoles.split(',').map(r => r.trim());
      const res = await api.post(`/companies/${companyId}/scrape`, { targetRoles: rolesArray });
      alert(`Scraped ${res.data.jobsFound} jobs successfully!`);
      // Refresh jobs list for this company
      fetchCompanyJobs(companyId);
    } catch (error: unknown) {
      console.error('Failed to scrape', error);
      if (error instanceof Error) {
        // @ts-expect-error error might be an AxiosError
        alert('Scraping failed: ' + (error.response?.data?.error || error.message));
      } else {
        alert('Scraping failed');
      }
    } finally {
      setScrapingId(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading Targeted Companies...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Target Companies Database</h1>
        <p className="text-muted-foreground mb-4">
          Scan specific company career pages for role matches instead of general job boards.
        </p>
        
        <div className="flex items-center space-x-4 mb-6 bg-secondary/20 p-4 rounded-lg">
          <label className="font-semibold text-sm">Target Roles to Look For:</label>
          <input 
            type="text" 
            value={targetRoles}
            onChange={(e) => setTargetRoles(e.target.value)}
            className="border p-2 rounded flex-1 bg-background text-sm"
            placeholder="e.g. Node.js, React, Frontend" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map(company => (
          <Card key={company.id} className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl mb-1">{company.name}</CardTitle>
                  <CardDescription>{company.category}</CardDescription>
                </div>
                {company.tier && <Badge variant="outline" className="text-xs bg-primary/10">{company.tier.split(':')[0]}</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-3 flex-1">
              <div className="text-sm">
                <p><span className="font-semibold text-muted-foreground mr-2">Location:</span>{company.location}</p>
                <p><span className="font-semibold text-muted-foreground mr-2">Core Stack:</span>{company.domainTechStack}</p>
                <p><span className="font-semibold text-muted-foreground mr-2">Website:</span><a href={`https://${company.careersWebsite}`} target="_blank" className="text-blue-500 hover:underline">{company.careersWebsite}</a></p>
              </div>

              {/* Jobs section */}
              {companyJobs[company.id] && companyJobs[company.id].length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-semibold text-sm mb-2 text-green-600">Recent Extracted Jobs:</h4>
                  <ul className="space-y-2 text-sm">
                    {companyJobs[company.id].map(job => (
                      <li key={job.id} className="bg-secondary/30 p-2 rounded flex justify-between items-center group">
                        <span className="font-medium truncate mr-2" title={job.title}>{job.title}</span>
                        <a href={job.applyUrl} target="_blank" className="text-blue-500 text-xs hover:underline shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">Apply</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-4 border-t bg-muted/20">
              <Button 
                className="w-full" 
                onClick={() => handleScrape(company.id)}
                disabled={scrapingId === company.id}
              >
                {scrapingId === company.id ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span> Scraping & AI Analyzing...
                  </>
                ) : 'Scrape Careers Page'}
              </Button>
              {!companyJobs[company.id] && (
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-2 w-10 p-0" 
                    onClick={() => fetchCompanyJobs(company.id)}
                    title="Load saved jobs"
                >
                  ↻
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
