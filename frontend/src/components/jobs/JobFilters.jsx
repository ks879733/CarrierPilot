import { Filter, RotateCcw } from 'lucide-react'
import ResponsiveSelect from './ResponsiveSelect.jsx'

export default function JobFilters({ type, city, minScore, sort, types, cities, onChange, onReset }) {
  return (
    <section className="job-filters" aria-label="Filter job recommendations">
      <div className="job-filter-heading"><span><Filter size={15} /> Refine results</span><button type="button" onClick={onReset}><RotateCcw size={13} /> Reset</button></div>
      <div className="job-filter-controls">
        <div className="job-filter-field"><span>Opportunity type</span><ResponsiveSelect id="job-type-filter" label="Opportunity type" value={type} onChange={(value) => onChange('type', value)} options={[{ value: 'all', label: 'All types' }, ...types.map((item) => ({ value: item, label: item }))]} /></div>
        <div className="job-filter-field"><span>Location</span><ResponsiveSelect id="job-city-filter" label="Location" value={city} onChange={(value) => onChange('city', value)} options={[{ value: 'all', label: 'All locations' }, ...cities.map((item) => ({ value: item, label: item }))]} /></div>
        <div className="job-filter-field"><span>Minimum match</span><ResponsiveSelect id="job-score-filter" label="Minimum match" value={String(minScore)} onChange={(value) => onChange('minScore', Number(value))} options={[{ value: '0', label: 'Any match' }, { value: '30', label: '30% or higher' }, { value: '50', label: '50% or higher' }, { value: '70', label: '70% or higher' }]} /></div>
        <div className="job-filter-field"><span>Sort by</span><ResponsiveSelect id="job-sort-filter" label="Sort by" value={sort} onChange={(value) => onChange('sort', value)} options={[{ value: 'match', label: 'Highest match' }, { value: 'internship', label: 'Internship first' }]} /></div>
      </div>
    </section>
  )
}
