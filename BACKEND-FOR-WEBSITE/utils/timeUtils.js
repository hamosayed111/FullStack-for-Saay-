/**
 * Calculates the difference in hours between two HH:MM time strings.
 * @param {string} startTime - Format "HH:MM"
 * @param {string} endTime - Format "HH:MM"
 * @returns {number} The elapsed time in decimal hours (e.g., 1.5)
 */
export const calculateHours = (startTime, endTime) => {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);
    
    const startTotalHours = startHours + (startMinutes / 60);
    const endTotalHours = endHours + (endMinutes / 60);
    
    return endTotalHours - startTotalHours;
};
