import TimeEntry from './TimeEntry.js'

class Statistics {
  #days = []

  constructor(days) {
    this.#days = days
  }

  getTotalDurationPerDay(day) {
    const timeEntries = this.#getTimeEntriesForDay(day)
    console.log('timeEntries', timeEntries)
    const duration = timeEntries.reduce((acc, entry) => {
      console.log('entry', entry, typeof entry, Array.isArray(entry))
      const entryValues = entry.get()

      return acc + entryValues?.duration ?? 0
    }, 0)

    console.log(day.dateFormat, day.weekday, timeEntries.length, TimeEntry.getTimeEntriesObjects(timeEntries), duration)

    return duration
  }

  getTasksStatisticsPerDay(day) {
    const timeEntries = this.#getTimeEntriesForDay(day)

    return this.#createTasksStats(timeEntries)
  }

  getAllStatisticsPerDay (day) {
    const durationInMinutes = this.getTotalDurationPerDay(day)
    const tasks = this.getTasksStatisticsPerDay(day)

    return {
      durationInMinutes,
      tasks,
      entriesCount: this.getTimeEntriesCountPerDay(day),
      meetingsCount: day.meetings.length,
      tasksCount: day.tasks.length,
    }
  }

  getTimeEntriesCountPerDay (day) {
    return this.#getTimeEntriesForDay(day).length
  }

  getTaskEntriesCountPerDayByTaskId (day, taskId) {
    const timeEntries = this.#getTimeEntriesForDay(day)

    return timeEntries.filter(entry => entry.get().taskId === taskId).length
  }

  getTaskEntriesCountPerWeekByTaskId (day, taskId) {
    const timeEntriesOfTheWeek = this.#days.reduce((acc, singleDay) => {
      const weekCount = singleDay?.weekCount

      if (weekCount !== day.weekCount) {
        return acc
      }

      return acc.concat(this.#getTimeEntriesForDay(singleDay))
    }, [])
    const taskEntriesOfTheWeek = timeEntriesOfTheWeek.filter(entry => entry.taskId === taskId)

    return taskEntriesOfTheWeek.length
  }

  #createTasksStats (timeEntries) {
    return timeEntries.reduce((acc, entry) => {
      const entryValues = entry.get()

      if (entryValues?.taskId == null) {
        return acc
      }

      let statsEntry = acc.find(item => item.taskId === entryValues.taskId)
      if (statsEntry == null) {
        statsEntry = {
          taskId: entryValues.taskId,
          durationInMinutes: entryValues.duration,
          entries: 1
        }
        acc.push(statsEntry)
      } else {
        statsEntry.durationInMinutes += entryValues.duration
        statsEntry.entries++
      }

      return acc
    }, [])
  }

  #getTimeEntriesForDay (day) {
    return day.entries
  }
}

export default Statistics