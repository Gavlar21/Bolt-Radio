const Alexa = require('ask-sdk-core');

const STATIONS = {
  bolt radio: {
    name:   'Bolt Radio',
    stream: 'https://stream-boltradio.creativedork.com',
  },
  bolt at christmas: {
    name:   'Bolt at Christmas',
    stream: 'https://stream-boltchristmas.creativedork.com',
  },
};

// Welcome message when skill opens
const LaunchHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'LaunchRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Hello and thank you for choosing to open the Amazon Alexa Bolt Radio Skill. Bolt Radio is proud to be play the biggest hits by the biggest artists right across North Lancashire and South Cumbria! Please select a station. You can say, open Bolt Radio, or Bolt at Christmas.')
      .reprompt('Say, open Bolt Radio, or Bolt at Christmas.')
      .withSimpleCard('Bolt Radio', 'Say, Bolt Radio\nBolt at Christmas.')
      .getResponse();
  },
};

// User says "Open Bolt Radio" or "Open Bolt at Christmas"
const OpenStationHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      handlerInput.requestEnvelope.request.intent.name === 'OpenStationIntent';
  },
  handle(handlerInput) {
    const slotValue = handlerInput.requestEnvelope.request.intent.slots.Station.value || '';
    const key = slotValue.toLowerCase().includes('bolt radio') ? 'bolt radio' : 'bolt at christmas';
    const station = STATIONS[key];

    return handlerInput.responseBuilder
      .speak(`Okay, now starting ${station.name}.`)
      .addDirective({
        type: 'AudioPlayer.Play',
        playBehavior: 'REPLACE_ALL',
        audioItem: {
          stream: {
            token: key,
            url: station.stream,
            offsetInMilliseconds: 0,
          },
          metadata: {
            title: station.name,
            subtitle: 'Bolt Radio',
          },
        },
      })
      .getResponse();
  },
};

// Stop / Pause / Cancel
const StopHandler = {
  canHandle(handlerInput) {
    const name = handlerInput.requestEnvelope.request.intent && handlerInput.requestEnvelope.request.intent.name;
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      (name === 'AMAZON.StopIntent' || name === 'AMAZON.CancelIntent' || name === 'AMAZON.PauseIntent');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .addDirective({ type: 'AudioPlayer.Stop' })
      .speak('Okay, that's been stopped for you. Would you like to listen again? If so, say open bolt radio or bolt at christmas. Otherwise, say exit.')
      .reprompt('Say open bolt radio, or bolt at Christmas.')
      .getResponse();
  },
};

// Help
const HelpHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'IntentRequest' &&
      handlerInput.requestEnvelope.request.intent.name === 'AMAZON.HelpIntent';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Say open bolt radio, or bolt at christmas.')
      .reprompt('Say Open bolt radio or bolt at christmas.')
      .getResponse();
  },
};

// Required stubs
const AudioPlayerHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type.startsWith('AudioPlayer.');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const SessionEndedHandler = {
  canHandle(handlerInput) {
    return handlerInput.requestEnvelope.request.type === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const ErrorHandler = {
  canHandle() { return true; },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Sorry, something went wrong. Please try again.')
      .getResponse();
  },
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchHandler,
    OpenStationHandler,
    StopHandler,
    HelpHandler,
    AudioPlayerHandler,
    SessionEndedHandler,
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();