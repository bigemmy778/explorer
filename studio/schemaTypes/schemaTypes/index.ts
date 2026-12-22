import {stayPhoto} from '../stayPhoto'
import {dateRange} from '../dateRange'
import {host} from '../host'
import {cancellationPolicy} from '../cancellationPolicy'
import {houseRules} from '../houseRules'
import {review} from '../review'
import {stay} from '../stay'

export const schemaTypes = [
  stay,
  host,
  review,
  cancellationPolicy,
  houseRules,
  stayPhoto,
  dateRange,
]