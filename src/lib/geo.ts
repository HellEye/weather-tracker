import { toast } from 'sonner'

export const useGeoLocation = () => {
  const readBrowserLocation = async () => {
    return new Promise<GeolocationCoordinates | null>((resolve) =>
      navigator.geolocation.getCurrentPosition(
        (position) => {
          toast.success('Location read successfully', {
            description: `Accuracy: ~${position.coords.accuracy}m`,
          })
          resolve(position.coords)
        },
        (err) => {
          console.error(err)
          let details = ''
          if (err.code === err.PERMISSION_DENIED) {
            details = 'Please allow location access.'
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            details = 'Try disabling adblock?'
          } else if (err.code === err.TIMEOUT) {
            details = 'Request timed out.'
          }
          toast.error('Failed to read location', {
            description: details,
          })
          resolve(null)
        },
      ),
    )
  }

  return {
    readBrowserLocation,
  }
}
