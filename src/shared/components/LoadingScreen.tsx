import { CSpinner } from '@coreui/react'

export function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="loading-screen">
      <CSpinner color="info" />
      <span>{label}</span>
    </div>
  )
}
