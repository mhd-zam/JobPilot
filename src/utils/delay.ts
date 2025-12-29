/**
 * Delays execution for a random amount of time between min and max milliseconds
 * @param min Minimum delay in ms
 * @param max Maximum delay in ms
 */
export const randomDelay = async (min: number = 2000, max: number = 5000): Promise<void> => {
    const delay = Math.floor(Math.random() * (max - min + 1) + min);
    return new Promise((resolve) => setTimeout(resolve, delay));
};
