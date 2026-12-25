import { useId } from 'react'

const Field = ({ label, value, onChange, multiline, className = '', ...props }) => {
  const id = useId()
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <Tag id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  )
}

export default Field
