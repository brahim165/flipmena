/**
 * A simple analytics tracking service.
 * In a real application, this would send data to a third-party service
 * like Google Analytics, Mixpanel, or a custom backend.
 *
 * @param eventName The name of the event to track.
 * @param properties An object containing additional data about the event.
 */
export const trackEvent = (eventName: string, properties: object): void => {
  console.log('[Analytics Event]', {
    event: eventName,
    properties,
    timestamp: new Date().toISOString(),
  });
};
