const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'La fecha de inicio es requerida'],
    },
    endDate: {
      type: Date,
      required: [true, 'La fecha de fin es requerida'],
      validate: {
        validator: function (value) {
          return value >= this.startDate;
        },
        message: 'La fecha de fin debe ser posterior o igual a la de inicio',
      },
    },
    tag: {
      type: String,
      enum: ['trabajo', 'personal', 'salud', 'finanzas', 'eventos', null],
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
