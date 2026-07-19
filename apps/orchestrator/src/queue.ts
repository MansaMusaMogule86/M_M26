import { Queue } from 'bullmq'; import IORedis from 'ioredis'; import { env } from './env.js';
export const redis=new IORedis(env.REDIS_URL,{maxRetriesPerRequest:null});
export const missionQueue=new Queue(env.MISSION_QUEUE_NAME,{connection:redis,defaultJobOptions:{attempts:3,backoff:{type:'exponential',delay:1000},removeOnComplete:1000,removeOnFail:5000}});
