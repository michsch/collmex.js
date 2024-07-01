import dayjs from 'dayjs'
import createConfig from '../../config/create-config.json' with { type: 'json' }
import { v4 as uuidv4 } from 'uuid'
import Day from './Day.js'

class Days {
  #days = []
  #firstDate = null
  #lastDate = null
  #djsFirstDate = null
  #djsLastDate = null

  constructor (firstDate, lastDate) {
    this.#firstDate = firstDate
    this.#lastDate = lastDate
    this.#djsFirstDate = dayjs(firstDate)
    this.#djsLastDate = dayjs(lastDate)

    this.#days = this.#create()
  }

  /**
   * Gets all days between the first and last date
   *
   * @public
   * @returns {*[]}
   */
  get days () {
    return this.#days
  }

  /**
   * Creates all days between the first and last date
   *
   * @private
   * @returns {*[]}
   */
  #create () {
    let entryCount = 0
    let weekCount = 0
    const days = []
    const afterLastDate = this.#djsLastDate.add(1, 'day').startOf('day')

    let djsDate = this.#djsFirstDate.clone()

    while (djsDate.isBefore(afterLastDate)) {
      const day = this.#createSingleDay(djsDate, weekCount)

      days.push(day)

      if (day.weekday === 'Sunday') {
        weekCount++
      }

      djsDate = djsDate.add(1, 'day')
      entryCount++
    }

    return days
  }

  /**
   * Creates a single day object
   *
   * @param {dayjs} djsDate
   * @param {Number} weekCount
   * @param {Object} config
   * @returns {{
   *   id: string,
   *   djsEndTime: null,
   *   entries: *[],
   *   dateFormat: *,
   *   weekday: string,
   *   meetings: *[],
   *   config,
   *   weekCount,
   *   djsDate: *,
   *   djsStartTime: *,
   *   tasks: *[]
 *   }}
   */
  #createSingleDay (djsDate, weekCount) {
    const weekday = this.#getWeekDay(djsDate)
    const config = createConfig.rules?.workingHoursPerWeekdayDay?.find(item => item.weekday === weekday) ?? null

    return new Day({
      id: uuidv4(),
      djsDate: djsDate.clone(),
      dateFormat: djsDate.format(),
      weekday,
      config: config,
      djsStartTime: this.#createStartTimeOfDay(djsDate.clone(), config?.startTimeFrom, config?.startTimeTo),
      weekCount: weekCount
    })
  }

  /**
   * Creates a random start time of day
   *
   * @param {dayjs} djsDate
   * @param {String} startTimeFrom
   * @param {String} startTimeTo
   * @returns {dayjs|null}
   */
  #createStartTimeOfDay (djsDate, startTimeFrom, startTimeTo) {
    const { hour: hourFrom, minute: minuteFrom} = this.#splitHoursAndMinutes(startTimeFrom)
    const { hour: hourTo, minute: minuteTo } = this.#splitHoursAndMinutes(startTimeTo)

    if (hourFrom == null || minuteFrom == null || hourTo == null || minuteTo == null) {
      return null
    }

    const earliestStartTime = djsDate.hour(hourFrom).minute(minuteFrom)
    const latestStartTime = djsDate.hour(hourTo).minute(minuteTo)
    const diffInMinutes = latestStartTime.diff(earliestStartTime, 'minute')
    const randomStartMinutesOffset = this.#randomNum(0, diffInMinutes)

    return earliestStartTime.add(randomStartMinutesOffset, 'minute')
  }

  /**
   * Gets the weekday name
   *
   * @private
   * @param {dayjs} djsDate
   * @returns {string}
   */
  #getWeekDay (djsDate) {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    return weekdays[djsDate.day()]
  }

  /**
   * Splits a string with hours and minutes (e.g. "10:15") into separate values
   *
   * @private
   * @param {string} time
   * @returns {{hour: null, minute: null}|{hour: number, minute: number}}
   */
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

  #randomNum (min, max) {
    return Math.round(Math.random() * (max - min) + min)
  }

  #round (num) {
    return Math.round(num * 100) / 100
  }
}

export default Days