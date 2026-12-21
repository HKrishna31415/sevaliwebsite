import React from 'react';
import { Link } from 'react-router-dom';

const companies = [
  {
    id: 'freytech', name: 'Freytech', url: 'https://freytech.com/',
    width: 2305, height: 270, topic: 'Water treatment and remediation',
    description: 'Freytech supplies oil-water separators and spill control valves. Its Environmental Balance Device (EBD) applications include wastewater treatment, oil pipelines, storage tanks and wells.',
    related: 'EBD applications', route: '/environmental-balance',
  },
  {
    id: 'petro-q', name: 'PETRO-Q', url: 'https://petro-q.com/',
    width: 270, height: 54, topic: 'Industrial equipment and services',
    description: 'PETRO-Q supplies engineered equipment for energy, construction and infrastructure projects in Qatar. Its product range covers piping, valves, rotating machinery and instrumentation, with local testing and maintenance services.',
    related: 'Industrial applications', route: '/industries',
  },
  {
    id: 'ecotrust', name: 'EcoTrust for Technology Solutions', url: 'https://ecotrust-ts.com/',
    width: 512, height: 268, topic: 'Resource efficiency',
    description: 'EcoTrust maps energy use, assesses water consumption and studies options for reducing carbon emissions. Its circular economy work examines where facilities can reuse materials and recover resources.',
    related: 'Environmental consulting', route: '/solutions#consulting',
  },
];

export function CompanyLogos() {
  return <nav aria-label="Technology providers" className="grid grid-cols-3 items-center gap-4 border-b border-gray-200 px-[6%] py-3 md:gap-12">
    {companies.map(company => <Link key={company.id} to={'/resources#' + company.id}
      className="flex h-14 items-center justify-center md:h-20">
      <img src={'/' + company.id + '.png'} alt={company.name} width={company.width} height={company.height}
        className="h-full w-full max-w-[220px] object-contain"/>
    </Link>)}
  </nav>;
}

export default function CompanyDirectory({ detailed = false }: { detailed?: boolean }) {
  return <section className="band" id="companies">
    <h2>Technology providers</h2>
    <div className="mt-8 grid gap-8 lg:grid-cols-3">
      {companies.map(company => <div key={company.id} id={company.id} className="flex flex-col border-t border-gray-200 pt-4">
        <a className="flex h-24 items-center justify-center focus-visible:outline-2"
          href={detailed ? company.url : '/resources#' + company.id}>
          <img src={'/' + company.id + '.png'} width={company.width} height={company.height}
            className="max-h-24 max-w-[80%] object-contain" alt={company.name} loading="lazy"/>
        </a>
        {detailed ? <>
          <h3 className="mt-6">{company.name}</h3>
          <p>{company.description}</p>
          <div className="mt-auto flex flex-wrap gap-x-5 underline underline-offset-4">
            <a className="py-3" href={company.url}>Company website</a>
            <Link className="py-3" to={company.route}>{company.related}</Link>
          </div>
        </> : <Link className="block py-3 text-center underline underline-offset-4"
          to={'/resources#' + company.id}>{company.topic}</Link>}
      </div>)}
    </div>
  </section>;
}
