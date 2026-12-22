import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  noIndex?: boolean;
}

const defaults = {
  title: 'Ian Alloway | AI Engineer · LLM Evaluation & Agent Tooling',
  description: 'AI engineer focused on LLM evaluation and agent tooling: eval work for AI labs, juryrig (an open-source LLM-judge audit kit), agent economics, and sports models. B.S. Information Science from USF; M.S. Artificial Intelligence in progress at USF.',
  url: 'https://ianalloway.xyz',
  image: '/og-research-desk.png',
  imageAlt: 'Ian Alloway portfolio research desk with a model calibration trace',
  siteName: 'Ian Alloway',
};

export default function SEO({ title, description, path = '', image, imageAlt, noIndex = false }: SEOProps) {
  const pageTitle = title ? `${title} | Ian Alloway` : defaults.title;
  const pageDescription = description || defaults.description;
  const pageUrl = `${defaults.url}${path}`;
  const pageImage = image || `${defaults.url}${defaults.image}`;
  const pageImageAlt = image ? imageAlt || pageTitle : defaults.imageAlt;

  return (
    <Helmet>
      {/* Primary */}
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <link rel="canonical" href={pageUrl} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:image" content={pageImage} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={pageImageAlt} />
      <meta property="og:site_name" content={defaults.siteName} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={pageImage} />
      <meta name="twitter:image:alt" content={pageImageAlt} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: 'Ian Alloway',
          url: defaults.url,
          jobTitle: 'AI Engineer',
          description: defaults.description,
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: 'University of South Florida',
          },
          knowsAbout: [
            'Machine Learning',
            'Data Science',
            'Python',
            'XGBoost',
            'AI Agents',
            'Sports Analytics',
            'Natural Language Processing',
          ],
          sameAs: [
            'https://github.com/ianalloway',
            'https://linkedin.com/in/ianit',
            'https://allowayai.substack.com',
          ],
        })}
      </script>

      {/* Misc */}
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      <meta name="author" content="Ian Alloway" />
      <meta name="keywords" content="Ian Alloway, AI Engineer, LLM Evaluation, AI Agents, juryrig, ML Engineer, Data Scientist, Machine Learning, Portfolio, USF, Sports Analytics, Model Evaluation, Applied AI, XGBoost, Python, React, FastAPI" />
      <meta name="theme-color" content="#0b0c0a" />
    </Helmet>
  );
}
