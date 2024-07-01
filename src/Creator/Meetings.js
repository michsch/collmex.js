import createConfig from '../../config/create-config.json' with { type: 'json' }
import dayjs from 'dayjs'
import TimeEntry from './TimeEntry.js'

class Meetings extends Array {
  #meetings = []
  #fields = {}

  constructor (day, fields) {
    super()
    this.#fields = fields
    this.#meetings = this.#create(day)

    this.#meetings.forEach(meeting => {
      this.push(meeting)
    })

    console.log('Meetings', this)
  }

  push (...items) {
    this.#meetings.push(...items)
    super.push(...items)
  }

  get meetings () {
    return this.#meetings
  }

  #create (day) {
    const meetingsConfig = createConfig.meetings.filter(meeting => meeting.rules?.weekday === day.weekday)

    return meetingsConfig
      .map(meeting => {
        const { hour, minute } = this.#splitHoursAndMinutes(meeting?.rules?.startTime)

        if (hour == null || minute == null || isNaN(hour) || isNaN(minute)) {
          return null
        }

        return new TimeEntry(
          {
            ...this.#fields,
            taskId: meeting.id,
          },
          meeting.names,
          day.djsDate?.hour(hour).minute(minute),
          meeting.rules?.minimumMinutes,
          meeting.rules?.maximumMinutes
        )
      })
      .filter(meeting => meeting != null)
      .sort((a, b) => {
        const { startDate: aStartDate } = a.get()
        const { startDate: bStartDate } = b.get()
        const djsAStartDate = dayjs(aStartDate)
        const djsBStartDate = dayjs(bStartDate)

        return djsAStartDate.isBefore(djsBStartDate) ? -1 : 1
      })
  }

  #splitHoursAndMinutes (time) {
    if (time == null) {
      return {
        hour: null,
        minute: null
      }
    }

    const splitTime = time.split(':')
    const hour = parseInt(splitTime[0], 10)
    const minute = parseInt(splitTime[1], 10)

    return {
      hour,
      minute
    }
  }
}

export default Meetings