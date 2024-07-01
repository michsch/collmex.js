import dayjs from 'dayjs'
import { v4 as uuidv4 } from 'uuid'

class TimeEntry {
  #djsStartDate = null
  #djsEndDate = null

  #entry = {
    id: '',
    category: '',
    project: '',
    taskId: '',
    task: '',
    subtask: '',
    notes: '',
    rate: '',
    roundingMethod: 'NEAREST',
    roundingMinutes: 1,
    startDate: null,
    endDate: null,
    startTimeFormat: '',
    endTimeFormat: '',
    duration: 0,
    sum: 0,
  }

  constructor (
    entryValues,
    notes,
    startDate,
    durationMinimumMinutes,
    durationMaximumMinutes,
    options = {
      startOffsetMinimumMinutes: 0,
      startOffsetMaximumMinutes: 0,
      nextEntryStartDate: null,
      nextEntryStartDateMaximumNegativeOffsetMinutes: 5
    },
  ) {
    Object.assign(this.#entry, entryValues, {
      id: entryValues.id ?? uuidv4()
    })

    const djsEarliestStartDate = dayjs(startDate)
    this.#djsStartDate = djsEarliestStartDate.add(
      this.#randomNum(options.startOffsetMinimumMinutes, options.startOffsetMaximumMinutes),
      'minute'
    )
    this.#djsEndDate = this.#createDjsEndDate(
      durationMinimumMinutes,
      durationMaximumMinutes,
      options.nextEntryStartDate,
      options.nextEntryStartDateMaximumNegativeOffsetMinutes
    )

    this.#entry.startDate = this.#djsStartDate.toDate()
    this.#entry.endDate = this.#djsEndDate.toDate()
    this.#entry.startTimeFormat = this.#djsStartDate.format()
    this.#entry.endTimeFormat = this.#djsEndDate.format()
    this.#entry.duration = this.#round(this.#djsEndDate.diff(this.#djsStartDate, 'minute'))
    this.#entry.notes = this.#createNotes(notes)

    const self = this
    return new Proxy(this, {
      get(target, prop) {
        if (prop in target) {
          const value = target[prop]
          return typeof value === 'function' ? value.bind(self) : value
        }
        return target.#entry[prop]
      }
    })
  }

  get () {
    return Object.assign({}, this.#entry)
  }

  static getTimeEntriesObjects (timeEntries) {
    return timeEntries.map(entry => entry.get())
  }

  #createDjsEndDate (
    durationMinimumMinutes,
    durationMaximumMinutes,
    nextEntryStartDate,
    nextEntryStartDateMaximumNegativeOffsetMinutes = 1
  ) {
    if (nextEntryStartDate == null) {
      return this.#djsStartDate.add(
        this.#randomNum(durationMinimumMinutes, durationMaximumMinutes),
        'minute'
      )
    }

    const djsNextEntryStartDate = dayjs(nextEntryStartDate)
    const nextEntryStartDateNegativeOffsetMinutes = this.#randomNum(
      1,
      nextEntryStartDateMaximumNegativeOffsetMinutes
    )

    return djsNextEntryStartDate.subtract(
      nextEntryStartDateNegativeOffsetMinutes,
      'minute'
    )
  }

  #createNotes (notes) {
    if (notes == null || (typeof notes !== 'string' && !(typeof notes === 'object' && Array.isArray(notes)))) {
      return ''
    }

    if (typeof notes === 'string') {
      return notes
    }

    const shuffledNotes = notes.sort((a, b) => 0.5 - Math.random())
    const randomNotes = shuffledNotes.find(note => {
      return note != null && typeof note === 'string' && note.length > 0
    })

    return randomNotes ?? ''
  }

  #randomNum (min, max) {
    return Math.round(Math.random() * (max - min) + min)
  }

  #round (num) {
    return Math.round(num * 100) / 100
  }
}

export default TimeEntry

const entryData = {
  category: 'test',
  project: 'project1',
  taskId: '101',
  task: 'task1',
  subtask: 'subtask1',
  notes: 'These are some notes'
};

const testInstance = new TimeEntry(entryData, 'Test notes', new Date(), 30, 60)
console.log(testInstance.id)
console.log(testInstance.get())