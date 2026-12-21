import React from 'react';
import { Link } from 'react-router-dom';

const companies = [
  {
    id: 'freytech', name: 'Freytech', url: 'https://freytech.com/',
    width: 2305, height: 270, role: 'Technology partner',
    description: 'Sevali Energy provides Freytech technology for oil-water separation, spill control and environmental remediation. Applications for Freytech’s Environmental Balance Devices (EBD) include wastewater treatment, pipelines and storage tanks.',
    related: 'EBD applications', route: '/environmental-balance',
  },
  {
    id: 'petro-q', name: 'PETRO-Q', url: 'https://petro-q.com/',
    width: 270, height: 54, role: 'Regional partner in Qatar',
    description: 'PETRO-Q represents Sevali Energy in Qatar. Its local team supplies equipment for energy, construction and infrastructure projects and provides testing and maintenance services.',
    related: 'Industrial applications', route: '/industries',
  },
  {
    id: 'ecotrust', name: 'EcoTrust for Technology Solutions', url: 'https://ecotrust-ts.com/',
    width: 512, height: 268, role: 'Regional partner in Egypt',
    description: 'EcoTrust represents Sevali Energy in Egypt. Its team assesses energy and water use, identifies opportunities to reduce emissions and helps facilities reuse materials and recover resources.',
    related: 'Environmental consulting', route: '/solutions#consulting',
  },
];

export function CompanyLogos() {
  return <nav aria-label="Partners & Distributors" className="grid grid-cols-2 items-center gap-x-5 border-b border-gray-200 px-[6%] pt-3 pb-14 sm:grid-cols-3 sm:pb-3 md:gap-x-12">
    {companies.map(company => <Link key={company.id} to={'/resources#' + company.id}
      className="flex h-20 items-center justify-center first:col-span-2 first:h-14 sm:first:col-span-1 sm:first:h-20 md:h-28 md:first:h-28">
      <img src={'/' + company.id + '.png'} alt={company.name} width={company.width} height={company.height}
        className="h-full w-full max-w-[270px] object-contain"/>
    </Link>)}
  </nav>;
}

export default function CompanyDirectory({ detailed = false }: { detailed?: boolean }) {
  return <section className="band" id="companies">
    <h2>Partners &amp; Distributors</h2>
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
          to={'/resources#' + company.id}>{company.role}</Link>}
      </div>)}
    </div>
  </section>;
}
