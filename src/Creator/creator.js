import dayjs from 'dayjs'
import fs from 'fs'
import localEnv from '../../config/local-env.js'
import createConfig from '../../config/create-config.json' with { type: 'json' }
import Days from './Days.js'
import Meetings from './Meetings.js'
import Tasks from './Tasks.js'
import TimeEntry from './TimeEntry.js'
import Statistics from './Statistics.js'

const start = '2024-10-01'
const end = '2024-10-31'
const firstDate = new Date(start)
const lastDate = new Date(end)

const config = {
  fields: {
    roundingMethod: 'NEAREST',
    category: 'mobilezone',
    project: 'mobilezone Performance [33]',
    rate: 90.75,
    roundingMinutes: 1,
    task: 'Software-Entwicklung [29]',
    subtask: '',
  },
}

class Creator {
  #firstDate = null
  #lastDate = null
  #djsFirstDate = null
  #djsLastDate = null
  #days = []
  #statistics = null
  #destDir = ''
  #destFileName = ''
  #destFileNamePrefix = ''
  #destFilePath = ''

  constructor (startDate, endDate) {
    this._id = 0

    this.#firstDate = new Date(startDate)
    this.#lastDate = new Date(endDate)
    this.#djsFirstDate = dayjs(this.#firstDate)
    this.#djsLastDate = dayjs(this.#lastDate)

    this.#days = new Days(this.#firstDate, this.#lastDate).days
    this.#statistics = new Statistics(this.#days)
    const tasks = this.#createTaskEntriesForEveryDay(this.#days)

    if (this.#firstDate == null || this.#lastDate == null) {
      console.log('First or last date not set.')
      return
    }

    this.#destDir = localEnv.DEST_DIR
    this.#destFileNamePrefix = localEnv.CREATOR_DEST_FILE_NAME_PREFIX
    this.#destFileName = `${localEnv.CREATOR_DEST_FILE_NAME_PREFIX}${this.#djsFirstDate.format('YYYYMMDD')}-${this.#djsLastDate.format('YYYYMMDD')}`
    this.#destFilePath = `${localEnv.DEST_DIR}/${this.#destFileName}`

    /* eslint-disable no-unused-vars */
    const tasksByDays = tasks.reduce((accumulator, task) => {
      const djsStartDate = dayjs(task.startDate)
      const dayObj = accumulator.find(dayObj => dayObj.day === djsStartDate.date())

      if (dayObj) {
        dayObj.tasks.push(task)
        dayObj.duration += this.#round(task.duration / 3600)
      } else {
        accumulator.push({
          day: djsStartDate.date(),
          date: djsStartDate.format('YYYY-MM-DD'),
          tasks: [task],
          duration: this.#round(task.duration / 3600),
        })
      }

      return accumulator
    }, [])
    /* eslint-enable no-unused-vars */

    const jsonForFile = tasks.map(task => {
      const djsStartDate = dayjs(task.startDate)
      const djsEndDate = dayjs(task.endDate)

      return {
        ...config.fields,
        // startTime: task.startTime.format('YYYY-MM-DDTHH:mm:ss') + '+0000',
        // endTime: task.endTime.format('YYYY-MM-DDTHH:mm:ss') + '+0000',
        startTime: djsStartDate.format(),
        endTime: djsEndDate.format(),
        duration: task.duration,
        notes: task.notes,
        sum: task.sum,
      }
    })

    this.#prepare()
    this.#writeJsonFile(jsonForFile)
    this.#createCsvFile(jsonForFile)
  }

  #prepare () {
    if (!fs.existsSync(this.#destDir)) {
      fs.mkdirSync(this.#destDir, { recursive: true })
    }
  }

  #writeJsonFile (jsonForFile) {
    console.log('this.#destFilePath', this.#destFilePath)
    //console.log('jsonForFile', jsonForFile)
    fs.writeFile(`${this.#destFilePath}.json`, JSON.stringify(jsonForFile), 'utf8', () => {})
  }

  #createCsvFile (jsArray) {
    const header = Object.keys(jsArray[0]).join(';') + '\n'
    const csv = header + jsArray.map(row => Object.values(row).join(';')).join('\n')
    fs.writeFile(`${this.#destFilePath}.csv`, csv, 'utf8', () => {})
  }

  #createId () {
    return this._id++
  }

  #createTaskEntriesForEveryDay (days) {
    let entries = []

    days.forEach(day => {
      const taskEntriesForDay = this.#createTaskEntriesForDay(day)
      entries = entries.concat(taskEntriesForDay)
    })

    console.log('days', Array.isArray(days), days.length)
    //console.log('entries', entries)

    return entries
  }

  #createTaskEntriesForDay (day) {
    const meetings = new Meetings(day, config.fields)
    day.addMeetings(meetings)
    const tasks = new Tasks(day, config.fields, this.#statistics)
    day.addTasks(tasks)

    console.log('dateFormat', day.dateFormat)
    console.log('weekday', day.weekday)
    console.log('meetings', day.meetings.map(meeting => meeting.get()))
    console.log('tasks', day.tasks.map(task => task.get()))
    console.log('statistics', JSON.stringify(this.#statistics))

    const entries = meetings.concat(tasks).sort((a, b) => {
      const { startDate: aStartDate } = a.get()
      const { startDate: bStartDate } = b.get()
      const djsAStartDate = dayjs(aStartDate)
      const djsBStartDate = dayjs(bStartDate)

      return djsAStartDate.isBefore(djsBStartDate) ? -1 : 1
    })

    return entries.map(entry => entry.get())

    //const tasks = [this.#createFirstEntryForDay(day)]

    // const tasks = []
    let durationTotal = tasks[0].duration
    let pause = false

    while (durationTotal < 28800) {
      if (!pause && tasks[tasks.length - 1].endTime.hour() >= 12) {
        //console.log(tasks[tasks.length - 1])
        tasks.push(this.#createTask(day, tasks, true))
        pause = true
      } else {
        tasks.push(this.#createTask(day, tasks, false))
      }

      durationTotal += tasks[tasks.length - 1].duration
    }

    return tasks
  }

  #createTask (day, tasks, setPause = false) {
    const minuteGap = setPause ? this.#randomNum(34, 52) : this.#randomNum(1, 8)

    const startTime = tasks[tasks.length - 1].endTime.add(minuteGap, 'minute')
    const task = config.tasks[this.#randomNum(0, config.tasks.length - 1)]
    const duration = this.#randomNum(task.minTime, task.maxTime)
    const endTime = startTime.add(duration, 'minute')

    const entry = new TimeEntry({
      ...config.fields,
    })

    return {
      ...config.fields,
      id: this.#createId(),
      startTime,
      endTime,
      startTimeFormat: startTime.format(),
      endTimeFormat: endTime.format(),
      duration: this.#round(duration * 60),
      sum: this.#round(config.fields.rate * duration / 60),
      notes: task.value,
    }
  }

  #randomNum (min, max) {
    return Math.round(Math.random() * (max - min) + min)
  }

  #round (num) {
    return Math.round(num * 100) / 100
  }
}

export const creator = new Creator(firstDate, lastDate)
export default Creator
